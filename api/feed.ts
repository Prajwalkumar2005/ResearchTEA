import { fail, json } from './_lib/http.js';
import { getFeed } from './_lib/pipeline.js';

/**
 * GET /api/feed: the AI-ranked feed plus a report of what the pipeline did.
 * Cached at the edge for 30 minutes, so the pipeline (and the Gemini quota)
 * runs at most twice an hour no matter how many people visit.
 */
async function GET(): Promise<Response> {
  try {
    return json(await getFeed(), { cache: 'public, s-maxage=1800, stale-while-revalidate=43200' });
  } catch (e) {
    return fail(502, e instanceof Error ? e.message : 'The feed could not be built');
  }
}

export default {
  fetch: (request: Request) => (request.method === 'GET' ? GET() : fail(405, 'Method not allowed')),
};
