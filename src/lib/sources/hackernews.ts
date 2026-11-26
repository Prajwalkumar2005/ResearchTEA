/**
 * Tech Tea: AI stories from the Hacker News front of the last two days, via the
 * free Algolia search API (no key, browser requests allowed).
 * https://hn.algolia.com/api
 */
export interface NewsItem {
  id: string;
  title: string;
  url: string;
  site: string;
  points: number;
  comments: number;
  at: string;
  discussion: string;
}

interface HNHit {
  objectID: string;
  title: string;
  url?: string;
  points: number;
  num_comments: number;
  created_at: string;
}

export async function fetchTechNews(signal?: AbortSignal): Promise<NewsItem[]> {
  const since = Math.floor(Date.now() / 1000) - 2 * 86_400;
  const url = `https://hn.algolia.com/api/v1/search?tags=story&query=AI&numericFilters=created_at_i>${since},points>40&hitsPerPage=30`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Hacker News responded ${res.status}`);
  const { hits } = (await res.json()) as { hits: HNHit[] };
  return hits
    .filter((h) => h.url && !/^(Ask|Show|Launch|Tell) HN/i.test(h.title))
    .sort((a, b) => b.points - a.points)
    .slice(0, 6)
    .map((h) => ({
      id: h.objectID,
      title: h.title,
      url: h.url!,
      site: new URL(h.url!).hostname.replace(/^www\./, ''),
      points: h.points,
      comments: h.num_comments,
      at: h.created_at,
      discussion: `https://news.ycombinator.com/item?id=${h.objectID}`,
    }));
}
