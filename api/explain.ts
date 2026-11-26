import { AIError, generateJSON, hasKey } from './_lib/gemini.js';
import { fail, json, limited, readBody } from './_lib/http.js';

/**
 * POST /api/explain: study notes for one paper, generated from its abstract.
 * One structured-output call returns the Hindi and Marathi summaries, the key
 * takeaways and a set of flashcards, so opening a paper costs a single request.
 */
interface Body {
  title: string;
  abstract: string;
}

export interface Notes {
  en: string;
  hi: string;
  mr: string;
  takeaways: string[];
  flashcards: { front: string; back: string; tag: string }[];
}

const SCHEMA = {
  type: 'OBJECT',
  properties: {
    en: { type: 'STRING', description: 'Summary in plain English, 2-3 sentences' },
    hi: { type: 'STRING', description: 'The same summary in Hindi (Devanagari script)' },
    mr: { type: 'STRING', description: 'The same summary in Marathi (Devanagari script)' },
    takeaways: { type: 'ARRAY', items: { type: 'STRING' }, description: '4 key takeaways, one sentence each' },
    flashcards: {
      type: 'ARRAY',
      description: '4 question-and-answer study cards',
      items: {
        type: 'OBJECT',
        properties: {
          front: { type: 'STRING', description: 'A question that tests understanding, not recall of wording' },
          back: { type: 'STRING', description: 'The answer in 1-2 sentences' },
          tag: { type: 'STRING', description: 'One of: Problem, Method, Result, Concept, Limitation' },
        },
        required: ['front', 'back', 'tag'],
      },
    },
  },
  required: ['en', 'hi', 'mr', 'takeaways', 'flashcards'],
};

const SYSTEM = `You write study notes for students from a research paper's abstract.
Use only what the abstract states. Never add results, numbers or claims it does not contain.
Write for a second-year engineering student: plain words, and explain a technical term the first time it appears.
In Hindi and Marathi, write naturally in Devanagari and keep established technical terms (for example "transformer", "diffusion") in their common form rather than forcing a translation.`;

async function POST(request: Request): Promise<Response> {
  if (!hasKey()) return fail(503, 'AI notes are not configured');
  if (limited(request, 'explain', 8)) return fail(429, 'Too many requests. Try again in a minute.');

  const body = await readBody<Body>(request);
  const title = body?.title?.trim().slice(0, 300);
  const abstract = body?.abstract?.trim().slice(0, 4000);
  if (!title || !abstract || abstract.length < 80) return fail(400, 'A title and abstract are required');

  try {
    const { data, model } = await generateJSON<Notes>(`Title: ${title}\n\nAbstract: ${abstract}`, SCHEMA, {
      system: SYSTEM,
      temperature: 0.3,
      maxOutputTokens: 3000,
      signal: AbortSignal.timeout(30_000),
    });
    if (!data?.en || !Array.isArray(data.takeaways) || !Array.isArray(data.flashcards)) return fail(502, 'The AI returned incomplete notes');
    return json({
      notes: { ...data, takeaways: data.takeaways.slice(0, 5), flashcards: data.flashcards.slice(0, 5) },
      model,
    });
  } catch (e) {
    const busy = e instanceof AIError && e.status === 429;
    return fail(busy ? 429 : 502, busy ? 'The free AI quota is used up for the moment. Try again shortly.' : 'The AI could not write notes just now.');
  }
}

export default {
  fetch: (request: Request) => (request.method === 'POST' ? POST(request) : fail(405, 'Method not allowed')),
};
