/**
 * Full-text loader for per-paper RAG. arXiv publishes an HTML rendering of most
 * recent papers; this turns it into section-aware chunks ready for retrieval.
 */
export interface Chunk {
  section: string;
  text: string;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m);

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/** HTML -> lines of text, with headings kept as "## Heading" markers. */
function toText(html: string): string {
  const bibliography = html.search(/<section[^>]*class="[^"]*ltx_bibliography/);
  let s = bibliography > 0 ? html.slice(0, bibliography) : html;
  const start = s.search(/<div[^>]*class="[^"]*ltx_abstract|<article/);
  if (start > 0) s = s.slice(start);
  return decode(
    s
      .replace(/<(script|style|nav|header|footer|figure|table|button|cite)\b[\s\S]*?<\/\1>/gi, ' ')
      // Keep the LaTeX source of a formula instead of its exploded MathML.
      .replace(/<math\b[^>]*?alttext="([^"]*)"[\s\S]*?<\/math>/gi, ' $1 ')
      .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, (_, h) => `\n## ${plain(h)}\n`)
      .replace(/<\/(p|div|li|section)>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

/** Splits into ~1000 character chunks on sentence boundaries, with a one-sentence overlap. */
export function chunk(text: string, size = 1000): Chunk[] {
  const chunks: Chunk[] = [];
  let section = 'Abstract';
  let buffer: string[] = [];
  let length = 0;

  const flush = (keepOverlap: boolean) => {
    const body = buffer.join(' ').trim();
    if (body.length > 120) chunks.push({ section, text: body });
    buffer = keepOverlap && buffer.length > 1 ? buffer.slice(-1) : [];
    length = buffer.join(' ').length;
  };

  for (const line of text.split('\n')) {
    if (line.startsWith('## ')) {
      flush(false);
      const heading = line.slice(3).trim();
      if (/^(references|acknowledg)/i.test(heading)) break;
      if (heading) section = heading.slice(0, 80);
      continue;
    }
    for (const sentence of line.split(/(?<=[.!?])\s+(?=[A-Z(])/)) {
      const piece = sentence.trim();
      if (!piece) continue;
      if (length + piece.length > size && length > 0) flush(true);
      buffer.push(piece.slice(0, size));
      length += piece.length + 1;
    }
  }
  flush(false);
  return chunks.slice(0, 160);
}

const cache = new Map<string, Chunk[]>();

/** Returns [] when arXiv has no HTML version; callers then answer from the abstract. */
export async function loadPaper(arxivId: string): Promise<Chunk[]> {
  if (!/^[\w.\-/]{5,40}$/.test(arxivId)) return [];
  const hit = cache.get(arxivId);
  if (hit) return hit;
  try {
    const res = await fetch(`https://arxiv.org/html/${arxivId}`, {
      headers: { 'user-agent': 'ResearchTea/1.0 (research digest)' },
      signal: AbortSignal.timeout(9_000),
      redirect: 'follow',
    });
    if (!res.ok) return [];
    const chunks = chunk(toText(await res.text()));
    if (cache.size >= 24) cache.delete(cache.keys().next().value!);
    cache.set(arxivId, chunks);
    return chunks;
  } catch {
    return [];
  }
}
