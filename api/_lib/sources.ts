/**
 * Paper sources. Each fetcher returns candidates keyed by arXiv id so the
 * pipeline can merge the same paper seen in more than one place.
 */
export interface Candidate {
  arxivId: string;
  title: string;
  abstract: string;
  authors: string[];
  date: string;
  categories: string[];
  affiliation?: string;
  upvotes: number;
  citations: number;
  hfSummary?: string;
  keywords: string[];
  projectPage?: string;
  origins: string[];
}

export interface SourceReport {
  name: string;
  url: string;
  fetched: number;
  ok: boolean;
  ms: number;
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const UA = { 'user-agent': 'ResearchTea/1.0 (research digest)' };

async function getText(url: string, ms: number, init?: RequestInit): Promise<string> {
  const res = await fetch(url, { ...init, headers: { ...UA, ...init?.headers }, signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(`${new URL(url).hostname} responded ${res.status}`);
  return res.text();
}

/* ---------- arXiv: the newest submissions in the AI categories ---------- */

const ARXIV_CATEGORIES = ['cs.AI', 'cs.LG', 'cs.CL', 'cs.CV', 'cs.RO'];
const ARXIV_URL = `https://export.arxiv.org/api/query?search_query=${ARXIV_CATEGORIES.map((c) => `cat:${c}`).join('+OR+')}&sortBy=submittedDate&sortOrder=descending&max_results=150`;

const unescapeXml = (s: string) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const tag = (xml: string, name: string) => unescapeXml(clean(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`).exec(xml)?.[1] ?? ''));

async function fetchArxiv(): Promise<Candidate[]> {
  const xml = await getText(ARXIV_URL, 12_000);
  return xml
    .split('<entry>')
    .slice(1)
    .map((entry): Candidate | null => {
      const arxivId = /arxiv\.org\/abs\/([^v<]+)/.exec(entry)?.[1];
      const abstract = tag(entry, 'summary');
      if (!arxivId || abstract.length < 200) return null;
      return {
        arxivId,
        title: tag(entry, 'title'),
        abstract,
        authors: [...entry.matchAll(/<name>([^<]+)<\/name>/g)].map((m) => unescapeXml(clean(m[1]))),
        date: tag(entry, 'published'),
        categories: [...entry.matchAll(/<category term="([^"]+)"/g)].map((m) => m[1]),
        upvotes: 0,
        citations: 0,
        keywords: [],
        origins: ['arXiv'],
      };
    })
    .filter((c): c is Candidate => !!c);
}

/* ---------- Hugging Face Daily Papers: what the community is upvoting ---------- */

const HF_URL = 'https://huggingface.co/api/daily_papers?limit=100';

interface HFItem {
  organization?: { fullname?: string } | null;
  paper?: {
    id: string;
    title: string;
    summary: string;
    authors: { name: string; hidden?: boolean }[];
    publishedAt: string;
    upvotes: number;
    ai_summary?: string;
    ai_keywords?: string[];
    projectPage?: string;
    organization?: { fullname?: string } | null;
  };
}

async function fetchHuggingFace(): Promise<Candidate[]> {
  const items = JSON.parse(await getText(HF_URL, 10_000)) as HFItem[];
  return items
    .filter((i) => i.paper?.id && i.paper.summary)
    .map((i) => {
      const p = i.paper!;
      return {
        arxivId: p.id,
        title: clean(p.title),
        abstract: clean(p.summary),
        authors: p.authors.filter((a) => !a.hidden).map((a) => a.name),
        date: p.publishedAt,
        categories: [],
        affiliation: i.organization?.fullname || p.organization?.fullname || undefined,
        upvotes: p.upvotes ?? 0,
        citations: 0,
        hfSummary: p.ai_summary?.trim() || undefined,
        keywords: (p.ai_keywords ?? []).slice(0, 6),
        projectPage: p.projectPage || undefined,
        origins: ['Hugging Face'],
      };
    });
}

/** Fetches every source in parallel. One source failing never fails the feed. */
export async function fetchCandidates(): Promise<{ candidates: Candidate[]; reports: SourceReport[]; scanned: number }> {
  const sources = [
    { name: 'arXiv', url: 'https://arxiv.org', run: fetchArxiv },
    { name: 'Hugging Face Daily Papers', url: 'https://huggingface.co/papers', run: fetchHuggingFace },
  ];
  const reports: SourceReport[] = [];
  const merged = new Map<string, Candidate>();
  let scanned = 0;

  await Promise.all(
    sources.map(async (s) => {
      const started = Date.now();
      try {
        const found = await s.run();
        scanned += found.length;
        reports.push({ name: s.name, url: s.url, fetched: found.length, ok: true, ms: Date.now() - started });
        for (const c of found) {
          const prev = merged.get(c.arxivId);
          if (!prev) merged.set(c.arxivId, c);
          else
            merged.set(c.arxivId, {
              ...prev,
              ...c,
              categories: prev.categories.length ? prev.categories : c.categories,
              authors: prev.authors.length >= c.authors.length ? prev.authors : c.authors,
              affiliation: prev.affiliation ?? c.affiliation,
              upvotes: Math.max(prev.upvotes, c.upvotes),
              hfSummary: prev.hfSummary ?? c.hfSummary,
              keywords: prev.keywords.length ? prev.keywords : c.keywords,
              projectPage: prev.projectPage ?? c.projectPage,
              origins: [...new Set([...prev.origins, ...c.origins])],
            });
        }
      } catch {
        reports.push({ name: s.name, url: s.url, fetched: 0, ok: false, ms: Date.now() - started });
      }
    }),
  );

  reports.sort((a, b) => a.name.localeCompare(b.name));
  return { candidates: [...merged.values()], reports, scanned };
}

/* ---------- Semantic Scholar: citation counts for the shortlisted papers ---------- */

export async function addCitations(candidates: Candidate[]): Promise<SourceReport> {
  const started = Date.now();
  const report = (fetched: number, ok: boolean): SourceReport => ({
    name: 'Semantic Scholar',
    url: 'https://www.semanticscholar.org',
    fetched,
    ok,
    ms: Date.now() - started,
  });
  try {
    const body = await getText('https://api.semanticscholar.org/graph/v1/paper/batch?fields=citationCount', 6_000, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ids: candidates.map((c) => `ARXIV:${c.arxivId}`) }),
    });
    const rows = JSON.parse(body) as ({ citationCount?: number } | null)[];
    let matched = 0;
    rows.forEach((row, i) => {
      if (!row || !candidates[i]) return;
      matched++;
      candidates[i].citations = row.citationCount ?? 0;
      candidates[i].origins = [...new Set([...candidates[i].origins, 'Semantic Scholar'])];
    });
    return report(matched, true);
  } catch {
    return report(0, false);
  }
}
