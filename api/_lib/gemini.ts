/**
 * Minimal Gemini REST client (no SDK, so cold starts stay fast).
 * The key stays on the server: it is read from GEMINI_API_KEY and never sent to the browser.
 */
const BASE = 'https://generativelanguage.googleapis.com/v1beta';

const list = (v: string | undefined, fallback: string[]) => {
  const parsed = (v ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return parsed.length ? parsed : fallback;
};

/** Tried in order: the next model is used when one is missing or over quota. */
export const chatModels = () => list(process.env.GEMINI_CHAT_MODELS, ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest']);
export const embedModel = () => process.env.GEMINI_EMBED_MODEL?.trim() || 'gemini-embedding-2';
export const EMBED_DIM = 256;

/** The key as pasted into the host's settings, minus stray whitespace, line breaks or quotes. */
const apiKey = () => (process.env.GEMINI_API_KEY ?? '').replace(/[\s"']/g, '');

export const hasKey = () => !!apiKey();

export class AIError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function call(path: string, body: unknown, signal?: AbortSignal): Promise<Response> {
  const key = apiKey();
  if (!key) throw new AIError(503, 'GEMINI_API_KEY is not set');
  // A key with characters that cannot go in an HTTP header was pasted wrongly. Say so, without revealing it.
  if (!/^[\x21-\x7E]+$/.test(key)) throw new AIError(503, `GEMINI_API_KEY is malformed: ${key.length} characters, some not valid in a key`);
  const route = path.split('?')[0];
  let res: Response;
  try {
    res = await fetch(`${BASE}/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
      signal,
    });
  } catch (e) {
    // Logged for the function logs. The key itself is never written.
    console.error(`[gemini] ${route} request failed: ${e instanceof Error ? `${e.name}: ${e.message}` : 'unknown error'}`);
    const code = (e as { cause?: { code?: string } })?.cause?.code;
    throw new AIError(502, `Could not reach Gemini (${e instanceof Error ? e.name : 'error'}${code ? `, ${code}` : ''}; key is ${key.length} characters)`);
  }
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    const message = /"message":\s*"([^"]+)"/.exec(detail)?.[1] ?? `Gemini responded ${res.status}`;
    console.error(`[gemini] ${route} responded ${res.status}: ${message}`);
    throw new AIError(res.status, message);
  }
  return res;
}

/** Runs `fn` against each chat model until one answers. Auth and bad-request errors are not retried. */
async function withFallback<T>(fn: (model: string) => Promise<T>): Promise<T> {
  let last: unknown;
  for (const model of chatModels()) {
    try {
      return await fn(model);
    } catch (e) {
      last = e;
      if (e instanceof AIError && ![404, 429, 500, 503].includes(e.status)) throw e;
      if (!(e instanceof AIError)) throw e;
    }
  }
  throw last;
}

export interface Turn {
  role: 'user' | 'model';
  text: string;
}

const contents = (turns: Turn[]) => turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] }));

interface GenOptions {
  system?: string;
  temperature?: number;
  maxOutputTokens?: number;
  signal?: AbortSignal;
}

const textOf = (data: any): string =>
  (data?.candidates?.[0]?.content?.parts ?? [])
    .filter((p: any) => !p.thought)
    .map((p: any) => p.text ?? '')
    .join('');

/** Structured output: the model must return JSON matching `schema`. */
export async function generateJSON<T>(prompt: string, schema: unknown, opts: GenOptions = {}): Promise<{ data: T; model: string }> {
  return withFallback(async (model) => {
    const res = await call(
      `models/${model}:generateContent`,
      {
        contents: contents([{ role: 'user', text: prompt }]),
        ...(opts.system && { systemInstruction: { parts: [{ text: opts.system }] } }),
        generationConfig: {
          temperature: opts.temperature ?? 0.2,
          maxOutputTokens: opts.maxOutputTokens ?? 4096,
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      },
      opts.signal,
    );
    const raw = textOf(await res.json());
    try {
      return { data: JSON.parse(raw) as T, model };
    } catch {
      throw new AIError(502, 'The model returned malformed JSON');
    }
  });
}

/** Streams the answer as text chunks. */
export async function streamText(turns: Turn[], opts: GenOptions = {}): Promise<{ model: string; chunks: AsyncGenerator<string> }> {
  return withFallback(async (model) => {
    const res = await call(
      `models/${model}:streamGenerateContent?alt=sse`,
      {
        contents: contents(turns),
        ...(opts.system && { systemInstruction: { parts: [{ text: opts.system }] } }),
        generationConfig: { temperature: opts.temperature ?? 0.3, maxOutputTokens: opts.maxOutputTokens ?? 1200 },
      },
      opts.signal,
    );
    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    async function* chunks() {
      let buffer = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          try {
            const text = textOf(JSON.parse(line.slice(5)));
            if (text) yield text;
          } catch {
            /* keep-alive or partial line */
          }
        }
      }
    }
    return { model, chunks: chunks() };
  });
}

/**
 * gemini-embedding-2 takes the task as a text prefix (it has no taskType field),
 * so documents and queries are formatted differently and land in the same space.
 */
export const asDocument = (title: string, text: string) => `title: ${title} | text: ${text}`;
export const asQuery = (query: string) => `task: search result | query: ${query}`;

/** Embeds texts in batches of 100. Returns L2-normalised vectors of EMBED_DIM floats. */
export async function embed(texts: string[], signal?: AbortSignal): Promise<Float32Array[]> {
  const model = embedModel();
  const out: Float32Array[] = [];
  for (let i = 0; i < texts.length; i += 100) {
    const res = await call(
      `models/${model}:batchEmbedContents`,
      {
        requests: texts.slice(i, i + 100).map((text) => ({
          model: `models/${model}`,
          content: { parts: [{ text }] },
          outputDimensionality: EMBED_DIM,
        })),
      },
      signal,
    );
    const data = (await res.json()) as { embeddings: { values: number[] }[] };
    for (const e of data.embeddings) {
      // Truncated (Matryoshka) embeddings are not unit length, so normalise them here.
      const v = Float32Array.from(e.values);
      let norm = 0;
      for (const x of v) norm += x * x;
      norm = Math.sqrt(norm) || 1;
      for (let j = 0; j < v.length; j++) v[j] /= norm;
      out.push(v);
    }
  }
  return out;
}
