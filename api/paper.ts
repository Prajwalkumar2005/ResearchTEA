import { fail, json, limited } from './_lib/http.js';

/**
 * GET /api/paper?id=<arXiv id>: the paper's arXiv HTML version, slimmed for the reader.
 *
 * arXiv does not allow browser requests to its HTML pages (no CORS), so this
 * fetches it server side. Every formula is replaced by a small tag holding its
 * LaTeX source (rendered by KaTeX in the browser), which also cuts the size by
 * 60-80%. The browser turns the rest into structured blocks; no HTML from here
 * is ever inserted into the page as-is.
 *
 * Papers are immutable per version, so the response is cached for a day at the edge.
 */
const ID = /^(\d{4}\.\d{4,5}|[a-z-]+(\.[A-Z]{2})?\/\d{7})(v\d+)?$/i;

const escapeAttr = (s: string) => s.replace(/&(?!(amp|lt|gt|quot|#\d+|#x[0-9a-f]+);)/gi, '&amp;').replace(/"/g, '&quot;');

export function slim(html: string): string {
  const start = html.search(/<article\b/i);
  const end = html.search(/<section[^>]*class="[^"]*ltx_bibliography/i);
  let body = start >= 0 ? html.slice(start, end > start ? end : undefined) : html;
  body = body
    .replace(/<(script|style|noscript|nav|header|footer|svg|button|annotation-xml|annotation)\b[\s\S]*?<\/\1>/gi, '')
    // A formula becomes <rt-math data-tex="..." data-display="block|inline"></rt-math>.
    .replace(/<math\b([^>]*)>[\s\S]*?<\/math>/gi, (_, attrs: string) => {
      const tex = /alttext="([^"]*)"/i.exec(attrs)?.[1] ?? '';
      const display = /display="block"/i.test(attrs) ? 'block' : 'inline';
      return `<rt-math data-tex="${escapeAttr(tex)}" data-display="${display}"></rt-math>`;
    })
    .replace(/\s(style|onclick|onload|onerror)="[^"]*"/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  return body;
}

async function GET(request: Request): Promise<Response> {
  if (limited(request, 'paper', 60)) return fail(429, 'Too many requests. Try again in a minute.');
  const id = new URL(request.url).searchParams.get('id')?.trim() ?? '';
  if (!ID.test(id)) return fail(400, 'A valid arXiv id is required');

  let res: Response;
  try {
    res = await fetch(`https://arxiv.org/html/${id}`, {
      headers: { 'user-agent': 'ResearchTea/1.0 (paper reader)' },
      signal: AbortSignal.timeout(15_000),
      redirect: 'follow',
    });
  } catch {
    return fail(502, 'arXiv could not be reached');
  }
  if (res.status === 404) return fail(404, 'arXiv has no HTML version of this paper');
  if (!res.ok) return fail(502, `arXiv responded ${res.status}`);

  const html = await res.text();
  // arXiv answers some missing conversions with a 200 page that has no article in it.
  if (!/<article\b/i.test(html)) return fail(404, 'arXiv has no HTML version of this paper');

  return json(
    { id, base: new URL(".", res.url || `https://arxiv.org/html/${id}`).href, html: slim(html) },
    { cache: 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' },
  );
}

export default {
  fetch: (request: Request) => (request.method === 'GET' ? GET(request) : fail(405, 'Method not allowed')),
};
