import { AIError, asQuery, embed } from './_lib/gemini.js';
import { fail, json, limited } from './_lib/http.js';
import { quantize } from './_lib/vector.js';

/**
 * GET /api/embed?q=...: the query embedding for semantic search.
 * The browser compares it with the paper vectors it already has, so search
 * costs one small request and identical queries are served from the edge cache.
 */
async function GET(request: Request): Promise<Response> {
  const q = new URL(request.url).searchParams.get('q')?.trim().slice(0, 300) ?? '';
  if (q.length < 3) return fail(400, 'Query too short');
  if (limited(request, 'embed', 40)) return fail(429, 'Too many searches. Try again in a minute.');
  try {
    const [vector] = await embed([asQuery(q)], AbortSignal.timeout(8_000));
    return json({ vec: quantize(vector) }, { cache: 'public, s-maxage=86400' });
  } catch (e) {
    return fail(e instanceof AIError ? e.status : 502, 'Semantic search is unavailable');
  }
}

export default {
  fetch: (request: Request) => (request.method === 'GET' ? GET(request) : fail(405, 'Method not allowed')),
};
