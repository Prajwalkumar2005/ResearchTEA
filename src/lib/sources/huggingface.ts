import type { Domain, Flashcard, ResearchPaper } from '../../types';

/**
 * Hugging Face Daily Papers: arXiv papers submitted by the community each day,
 * ranked by upvotes. Free, no key, and it allows browser requests (CORS).
 * https://huggingface.co/papers
 */
const ENDPOINT = 'https://huggingface.co/api/daily_papers?limit=100';

interface HFAuthor {
  name: string;
  hidden?: boolean;
}
interface HFItem {
  title: string;
  numComments?: number;
  organization?: { fullname?: string; name?: string } | null;
  paper: {
    id: string;
    title: string;
    summary: string;
    authors: HFAuthor[];
    publishedAt: string;
    submittedOnDailyAt?: string;
    upvotes: number;
    ai_summary?: string;
    ai_keywords?: string[];
    projectPage?: string;
    organization?: { fullname?: string } | null;
  };
}

const DOMAIN_RULES: [Exclude<Domain, 'All'>, RegExp][] = [
  ['Quantum Computing', /\bquantum\b/i],
  ['Bio-AI & Health', /\b(medical|clinical|protein|molecul|drug|genom|biolog|patient|health|radiolog|patholog|cell)\w*/i],
  ['Robotics & Embodied', /\b(robot|embodied|manipulation|locomotion|humanoid|grasp|sim-to-real|real-to-sim|autonomous driving|driving)\w*/i],
  ['Systems & Infra', /\b(kernel|gpu|inference serving|serving|throughput|latency|quantiz|compression|distributed|cache|hardware|compiler|sparsity|efficient inference)\w*/i],
  ['Computer Vision', /\b(image|video|visual|vision|3d|scene|segmentation|detection|pixel|render|camera|gaussian splatting)\w*/i],
  ['Large Language Models', /\b(language model|llm|reasoning|token|instruction|chain-of-thought|agent|rlvr|verifiable reward|text)\w*/i],
];

function classify(text: string): Exclude<Domain, 'All'> {
  for (const [domain, re] of DOMAIN_RULES) if (re.test(text)) return domain;
  return 'Generative AI';
}

const sentences = (text: string) =>
  text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30);

/** Picks the abstract sentences that carry the contribution and the results. */
function takeaways(abstract: string, alreadyShown: string): string[] {
  const all = sentences(abstract).filter((s) => !alreadyShown.includes(s));
  const key = all.filter((s) => /\b(we (propose|present|introduce|show|find|demonstrate)|outperform|achiev|improv|state-of-the-art|results?)\b/i.test(s));
  return (key.length >= 2 ? key : all).slice(0, 4);
}

function shortName(title: string) {
  const beforeColon = title.split(':')[0].trim();
  return beforeColon.length <= 40 ? beforeColon : 'this paper';
}

/** Flashcards built only from the paper's own abstract, so they stay grounded. */
function flashcards(id: string, title: string, abstract: string): Flashcard[] {
  const all = sentences(abstract);
  const name = shortName(title);
  const problem = all[0];
  const method = all.find((s) => /\bwe (propose|present|introduce|develop)\b/i.test(s));
  const result = all.find((s) => /\b(outperform|achiev|improv|state-of-the-art|surpass|reduc)\w*/i.test(s) && s !== method);
  const cards: Flashcard[] = [];
  if (problem) cards.push({ id: `${id}-fc1`, front: `What problem does ${name} address?`, back: problem, tag: 'Problem' });
  if (method) cards.push({ id: `${id}-fc2`, front: `What does ${name} propose?`, back: method, tag: 'Method' });
  if (result) cards.push({ id: `${id}-fc3`, front: `What result does ${name} report?`, back: result, tag: 'Result' });
  return cards;
}

function toPaper(item: HFItem): ResearchPaper {
  const p = item.paper;
  const abstract = p.summary.replace(/\s+/g, ' ').trim();
  const keywords = (p.ai_keywords ?? []).slice(0, 6);
  const affiliation = item.organization?.fullname || p.organization?.fullname || 'Independent researchers';
  const words = abstract.split(' ').length;
  const firstTwo = sentences(abstract).slice(0, 2).join(' ');
  const summaryEn = p.ai_summary?.trim() || firstTwo;

  return {
    id: `arxiv-${p.id}`,
    title: p.title.replace(/\s+/g, ' ').trim(),
    authors: p.authors.filter((a) => !a.hidden).map((a) => a.name),
    primaryAffiliation: affiliation,
    date: p.publishedAt,
    publishedIn: 'arXiv preprint',
    domain: classify(`${p.title} ${keywords.join(' ')} ${abstract.slice(0, 400)}`),
    teaBlend: 'Green Tea',
    readingTimeMinutes: Math.max(2, Math.round(words / 90)),
    citations: 0,
    rating: 0,
    brewCount: p.upvotes,
    upvotes: p.upvotes,
    isPreprint: true,
    arxivId: p.id,
    url: `https://arxiv.org/abs/${p.id}`,
    projectPage: p.projectPage || undefined,
    abstract,
    // Hindi and Marathi are written by the AI on request. Empty = not translated yet.
    summary: { en: summaryEn, hi: '', mr: '' },
    keyTakeaways: takeaways(abstract, summaryEn),
    flashcards: flashcards(`arxiv-${p.id}`, p.title, abstract),
    tags: keywords,
    practicalImpact: '',
    source: 'live',
    origins: ['Hugging Face'],
  };
}

export async function fetchDailyPapers(signal?: AbortSignal): Promise<ResearchPaper[]> {
  const res = await fetch(ENDPOINT, { signal });
  if (!res.ok) throw new Error(`Hugging Face responded ${res.status}`);
  const items = (await res.json()) as HFItem[];
  const seen = new Set<string>();
  return items
    .filter((i) => i.paper?.id && i.paper.summary && !seen.has(i.paper.id) && seen.add(i.paper.id))
    .map(toPaper);
}
