import type { FeedResponse } from '../types';

/** Thin client for the serverless API in /api. The Gemini key never reaches the browser. */

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function parse<T>(res: Response): Promise<T> {
  const isJson = res.headers.get('content-type')?.includes('json');
  if (!res.ok || !isJson) {
    const message = isJson ? ((await res.json().catch(() => null)) as { error?: string } | null)?.error : null;
    throw new ApiError(res.ok ? 502 : res.status, message ?? 'The service is unavailable');
  }
  return res.json() as Promise<T>;
}

export const fetchFeed = (signal?: AbortSignal) => fetch('/api/feed', { signal }).then((r) => parse<FeedResponse>(r));

export const fetchQueryVec = (q: string, signal?: AbortSignal) =>
  fetch(`/api/embed?q=${encodeURIComponent(q)}`, { signal })
    .then((r) => parse<{ vec: string }>(r))
    .then((r) => r.vec);

export interface Notes {
  en: string;
  hi: string;
  mr: string;
  takeaways: string[];
  flashcards: { front: string; back: string; tag: string }[];
}

export const fetchNotes = (paper: { title: string; abstract: string }) =>
  fetch('/api/explain', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: paper.title, abstract: paper.abstract }),
  })
    .then((r) => parse<{ notes: Notes }>(r))
    .then((r) => r.notes);

/* ---------- Chat (server-sent events) ---------- */

export interface ChatSource {
  n: number;
  label: string;
  snippet: string;
  paperId?: string;
}

export interface ChatRetrieval {
  sources: ChatSource[];
  retrieval: 'hybrid' | 'lexical';
  searched: number;
}

export interface ChatRequest {
  messages: { role: 'user' | 'assistant'; text: string }[];
  paper?: { id: string; title: string; abstract: string; arxivId?: string; notes?: string[] };
}

interface ChatHandlers {
  onSources: (r: ChatRetrieval) => void;
  onDelta: (text: string) => void;
}

/** Resolves when the answer is complete. Rejects with ApiError if the AI is unavailable. */
export async function streamChat(body: ChatRequest, handlers: ChatHandlers, signal?: AbortSignal): Promise<void> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok || !res.body || !res.headers.get('content-type')?.includes('event-stream')) {
    const message = ((await res.json().catch(() => null)) as { error?: string } | null)?.error;
    throw new ApiError(res.ok ? 502 : res.status, message ?? 'The assistant is unavailable');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split('\n\n');
    buffer = frames.pop() ?? '';
    for (const frame of frames) {
      const event = /^event: (.+)$/m.exec(frame)?.[1];
      const raw = /^data: (.+)$/m.exec(frame)?.[1];
      if (!event || !raw) continue;
      const data = JSON.parse(raw);
      if (event === 'sources') handlers.onSources(data as ChatRetrieval);
      else if (event === 'delta') handlers.onDelta((data as { text: string }).text);
      else if (event === 'error') throw new ApiError(502, (data as { message: string }).message);
    }
  }
}

/* ---------- Paper reader ---------- */

export interface PaperHtml {
  id: string;
  base: string;
  html: string;
}

export const fetchPaperHtml = (arxivId: string, signal?: AbortSignal) =>
  fetch(`/api/paper?id=${encodeURIComponent(arxivId)}`, { signal }).then((r) => parse<PaperHtml>(r));

export type ClarifyKind = 'passage' | 'why' | 'term' | 'equation' | 'figure' | 'section';
export type ReadingLevel = 'beginner' | 'student' | 'expert';

export interface ClarifyRequest {
  kind: ClarifyKind;
  lang: 'en' | 'hi' | 'mr';
  level: ReadingLevel;
  title: string;
  section: string;
  passage: string;
  context: string;
}

/** Streams an explanation. Resolves when complete; rejects with ApiError when the AI is unavailable. */
export async function streamClarify(body: ClarifyRequest, onDelta: (text: string) => void, signal?: AbortSignal): Promise<void> {
  const res = await fetch('/api/clarify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok || !res.body || !res.headers.get('content-type')?.includes('event-stream')) {
    const message = ((await res.json().catch(() => null)) as { error?: string } | null)?.error;
    throw new ApiError(res.ok ? 502 : res.status, message ?? 'Explanations are unavailable right now');
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split('\n\n');
    buffer = frames.pop() ?? '';
    for (const frame of frames) {
      const event = /^event: (.+)$/m.exec(frame)?.[1];
      const raw = /^data: (.+)$/m.exec(frame)?.[1];
      if (!event || !raw) continue;
      const data = JSON.parse(raw);
      if (event === 'delta') onDelta((data as { text: string }).text);
      else if (event === 'error') throw new ApiError(502, (data as { message: string }).message);
    }
  }
}

export const makeCard = (body: Omit<ClarifyRequest, 'kind'>) =>
  fetch('/api/clarify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...body, kind: 'card' }),
  })
    .then((r) => parse<{ card: { front: string; back: string; tag: string } }>(r))
    .then((r) => r.card);
