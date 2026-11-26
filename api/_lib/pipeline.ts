/**
 * The feed pipeline. One run does:
 *
 *   1. Ingest      arXiv + Hugging Face Daily Papers, merged by arXiv id
 *   2. Shortlist   cheap prior (upvotes, freshness) keeps the top candidates
 *   3. Enrich      citation counts from Semantic Scholar
 *   4. Embed       title + abstract -> 256-d vectors (Gemini embeddings)
 *   5. Classify    zero-shot domain: nearest domain description in embedding space
 *   6. Review      an LLM scores the best candidates for novelty, impact, clarity
 *   7. Rank        weighted blend of the signals, then MMR to keep the top diverse
 *
 * Every stage degrades on its own: without a key or quota the feed still ranks
 * on community and recency signals, and the report says which stages ran.
 */
import type { AISignals, FeedResponse, Flashcard, PipelineReport, ResearchPaper } from '../../src/types/index.js';
import { asDocument, embed, embedModel, generateJSON, hasKey } from './gemini.js';
import { addCitations, fetchCandidates, type Candidate } from './sources.js';
import { cosine, mmr, quantize } from './vector.js';

type DomainName = ResearchPaper['domain'];

const SHORTLIST = 90;
const REVIEWED = 24;

export const WEIGHTS: Record<keyof AISignals, number> = { judge: 0.4, community: 0.3, recency: 0.15, topic: 0.15 };

/** Label descriptions for zero-shot classification. The regex is the fallback when embeddings are unavailable. */
const DOMAINS: { name: DomainName; describe: string; rule: RegExp }[] = [
  {
    name: 'Large Language Models',
    describe: 'Large language models: LLM training, reasoning, prompting, agents, tool use, retrieval-augmented generation, evaluation and alignment of text models.',
    rule: /\b(language model|llm|reasoning|token|instruction|chain-of-thought|agent|prompt|retrieval-augmented|text)\w*/i,
  },
  {
    name: 'Generative AI',
    describe: 'Generative models: diffusion, flow matching, GANs, image, video, audio and music generation, text-to-image synthesis and editing.',
    rule: /\b(diffusion|generat|text-to-image|text-to-video|synthesis|flow matching)\w*/i,
  },
  {
    name: 'Computer Vision',
    describe: 'Computer vision: image and video understanding, object detection, segmentation, 3D reconstruction, depth, tracking and visual representation learning.',
    rule: /\b(image|video|visual|vision|3d|scene|segmentation|detection|pixel|render|camera|gaussian splatting)\w*/i,
  },
  {
    name: 'Robotics & Embodied',
    describe: 'Robotics and embodied AI: manipulation, locomotion, navigation, humanoids, autonomous driving, sim-to-real transfer and vision-language-action policies.',
    rule: /\b(robot|embodied|manipulation|locomotion|humanoid|grasp|sim-to-real|autonomous driving|driving)\w*/i,
  },
  {
    name: 'Systems & Infra',
    describe: 'Machine learning systems: efficient inference and training, quantization, compression, compilers, hardware accelerators, distributed training and serving.',
    rule: /\b(gpu|serving|throughput|latency|quantiz|compression|distributed|cache|hardware|compiler|sparsity|efficient inference)\w*/i,
  },
  {
    name: 'Quantum Computing',
    describe: 'Quantum computing: qubits, quantum circuits, quantum error correction, quantum algorithms and quantum machine learning.',
    rule: /\bquantum\b/i,
  },
  {
    name: 'Bio-AI & Health',
    describe: 'AI for biology and health: medical imaging, clinical data, drug discovery, protein structure, genomics and molecular modelling.',
    rule: /\b(medical|clinical|protein|molecul|drug|genom|biolog|patient|health|radiolog|patholog|cell)\w*/i,
  },
];

function classifyByRule(text: string): DomainName {
  for (const name of ['Quantum Computing', 'Bio-AI & Health', 'Robotics & Embodied', 'Systems & Infra', 'Generative AI', 'Computer Vision', 'Large Language Models'] as DomainName[]) {
    if (DOMAINS.find((d) => d.name === name)!.rule.test(text)) return name;
  }
  return 'Large Language Models';
}

/* ---------- Embedding cache: a paper is embedded once per warm instance ---------- */

const vectorCache = new Map<string, Float32Array>();
let domainVectors: Float32Array[] | null = null;

async function embedAll(candidates: Candidate[]): Promise<{ vectors: (Float32Array | null)[]; domains: Float32Array[] | null }> {
  if (!hasKey()) return { vectors: candidates.map(() => null), domains: null };
  const missing = candidates.filter((c) => !vectorCache.has(c.arxivId));
  const texts = missing.map((c) => asDocument(c.title, c.abstract.slice(0, 900)));
  const needDomains = !domainVectors;
  if (needDomains) texts.push(...DOMAINS.map((d) => asDocument(d.name, d.describe)));
  try {
    if (texts.length) {
      const out = await embed(texts, AbortSignal.timeout(25_000));
      missing.forEach((c, i) => vectorCache.set(c.arxivId, out[i]));
      if (needDomains) domainVectors = out.slice(missing.length);
      if (vectorCache.size > 800) for (const key of [...vectorCache.keys()].slice(0, vectorCache.size - 800)) vectorCache.delete(key);
    }
  } catch {
    /* quota or network: fall through with whatever is cached */
  }
  return { vectors: candidates.map((c) => vectorCache.get(c.arxivId) ?? null), domains: domainVectors };
}

/* ---------- LLM review ---------- */

interface Review {
  i: number;
  novelty: number;
  impact: number;
  clarity: number;
  verdict: string;
  tldr: string;
}

const REVIEW_SCHEMA = {
  type: 'ARRAY',
  items: {
    type: 'OBJECT',
    properties: {
      i: { type: 'INTEGER', description: 'Index of the paper as given' },
      novelty: { type: 'INTEGER', description: '1-10: how new the idea is' },
      impact: { type: 'INTEGER', description: '1-10: how much it could change research or practice' },
      clarity: { type: 'INTEGER', description: '1-10: how concrete and well-supported the claims are' },
      verdict: { type: 'STRING', description: 'One sentence, at most 24 words: why a reader should care' },
      tldr: { type: 'STRING', description: 'Two plain-English sentences a second-year student can follow' },
    },
    required: ['i', 'novelty', 'impact', 'clarity', 'verdict', 'tldr'],
  },
};

const REVIEW_SYSTEM = `You review machine-learning preprints for a daily research digest.
Judge each paper only from its title and abstract. Be calibrated: most papers score 4 to 7, and 9 or 10 is rare.
Do not reward hype words. Penalise vague claims with no numbers or evidence.
Never invent results, numbers or names that are not in the abstract.`;

async function review(candidates: Candidate[]): Promise<{ reviews: Map<number, Review>; model: string | null }> {
  if (!hasKey() || !candidates.length) return { reviews: new Map(), model: null };
  const prompt = `Review these ${candidates.length} papers. Return one object per paper.\n\n${candidates
    .map((c, i) => `[${i}] ${c.title}\n${c.abstract.slice(0, 1000)}`)
    .join('\n\n')}`;
  try {
    const { data, model } = await generateJSON<Review[]>(prompt, REVIEW_SCHEMA, {
      system: REVIEW_SYSTEM,
      temperature: 0.1,
      maxOutputTokens: 8192,
      signal: AbortSignal.timeout(40_000),
    });
    const clamp = (n: number) => Math.min(10, Math.max(1, Math.round(n) || 1));
    const reviews = new Map<number, Review>();
    for (const r of Array.isArray(data) ? data : []) {
      if (!Number.isInteger(r.i) || r.i < 0 || r.i >= candidates.length) continue;
      reviews.set(r.i, { ...r, novelty: clamp(r.novelty), impact: clamp(r.impact), clarity: clamp(r.clarity) });
    }
    return { reviews, model };
  } catch {
    return { reviews: new Map(), model: null };
  }
}

/* ---------- Shaping a candidate into the paper the app renders ---------- */

const sentences = (text: string) =>
  text
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30);

function takeaways(abstract: string, alreadyShown: string): string[] {
  const all = sentences(abstract).filter((s) => !alreadyShown.includes(s));
  const key = all.filter((s) => /\b(we (propose|present|introduce|show|find|demonstrate)|outperform|achiev|improv|state-of-the-art|results?)\b/i.test(s));
  return (key.length >= 2 ? key : all).slice(0, 4);
}

function flashcards(id: string, title: string, abstract: string): Flashcard[] {
  const all = sentences(abstract);
  const head = title.split(':')[0].trim();
  const name = head.length <= 40 ? head : 'this paper';
  const method = all.find((s) => /\bwe (propose|present|introduce|develop)\b/i.test(s));
  const result = all.find((s) => /\b(outperform|achiev|improv|state-of-the-art|surpass|reduc)\w*/i.test(s) && s !== method);
  const cards: Flashcard[] = [];
  if (all[0]) cards.push({ id: `${id}-fc1`, front: `What problem does ${name} address?`, back: all[0], tag: 'Problem' });
  if (method) cards.push({ id: `${id}-fc2`, front: `What does ${name} propose?`, back: method, tag: 'Method' });
  if (result) cards.push({ id: `${id}-fc3`, front: `What result does ${name} report?`, back: result, tag: 'Result' });
  return cards;
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/* ---------- The run ---------- */

export async function buildFeed(): Promise<FeedResponse> {
  const started = Date.now();
  const { candidates, reports, scanned } = await fetchCandidates();
  if (!candidates.length) throw new Error('No paper source responded');

  // 2. Shortlist on signals that cost nothing to compute.
  const age = (c: Candidate) => Math.max(0, (Date.now() - +new Date(c.date)) / 86_400_000);
  const recency = (c: Candidate) => Math.exp(-age(c) / 5);
  const maxUp = Math.max(1, ...candidates.map((c) => c.upvotes));
  const community = (c: Candidate) => Math.min(1, Math.log1p(c.upvotes + 2 * c.citations) / Math.log1p(maxUp));
  const shortlist = candidates
    .map((c) => ({ c, prior: 0.65 * community(c) + 0.35 * recency(c) + (c.origins.length > 1 ? 0.05 : 0) }))
    .sort((a, b) => b.prior - a.prior)
    .slice(0, SHORTLIST)
    .map((x) => x.c);

  // 3 + 4. Citations and embeddings in parallel.
  const [citationReport, { vectors, domains }] = await Promise.all([addCitations(shortlist), embedAll(shortlist)]);
  reports.push(citationReport);
  const embedded = vectors.filter(Boolean).length;

  // 5. Zero-shot domain and topic fit.
  const classified = shortlist.map((c, i) => {
    const v = vectors[i];
    if (!v || !domains) return { domain: classifyByRule(`${c.title} ${c.keywords.join(' ')} ${c.abstract.slice(0, 400)}`), fit: 0 };
    const sims = domains.map((d) => cosine(v, d));
    const best = sims.indexOf(Math.max(...sims));
    return { domain: DOMAINS[best].name, fit: sims[best] };
  });
  const fits = classified.map((x) => x.fit);
  const [minFit, maxFit] = [Math.min(...fits), Math.max(...fits)];
  const topic = (i: number) => (maxFit > minFit ? (classified[i].fit - minFit) / (maxFit - minFit) : 0);

  // 6. The LLM reviews the strongest candidates only, to stay inside the free quota.
  const pre = shortlist.map((c, i) => 0.55 * community(c) + 0.25 * recency(c) + 0.2 * topic(i));
  const toReview = pre
    .map((s, i) => [s, i] as const)
    .sort((a, b) => b[0] - a[0])
    .slice(0, REVIEWED)
    .map(([, i]) => i);
  const { reviews, model } = await review(toReview.map((i) => shortlist[i]));
  const reviewOf = new Map(toReview.map((index, k) => [index, reviews.get(k)] as const));

  // 7. Blend, then diversify.
  const signals = shortlist.map((c, i): AISignals => {
    const r = reviewOf.get(i);
    return {
      community: round(community(c)),
      recency: round(recency(c)),
      topic: round(topic(i)),
      judge: r ? round((0.4 * r.novelty + 0.4 * r.impact + 0.2 * r.clarity) / 10) : null,
    };
  });
  const scores = signals.map((s) => {
    // Unreviewed papers are scored on the remaining signals, renormalised and discounted.
    if (s.judge === null) return (0.85 * (WEIGHTS.community * s.community + WEIGHTS.recency * s.recency + WEIGHTS.topic * s.topic)) / (1 - WEIGHTS.judge);
    return WEIGHTS.judge * s.judge + WEIGHTS.community * s.community + WEIGHTS.recency * s.recency + WEIGHTS.topic * s.topic;
  });
  const order = mmr(scores, vectors, shortlist.length);

  const papers = order.map((i, rank): ResearchPaper => {
    const c = shortlist[i];
    const r = reviewOf.get(i);
    const id = `arxiv-${c.arxivId}`;
    const summary = r?.tldr || c.hfSummary || sentences(c.abstract).slice(0, 2).join(' ') || c.abstract.slice(0, 280);
    return {
      id,
      title: c.title,
      authors: c.authors,
      primaryAffiliation: c.affiliation ?? 'Independent researchers',
      date: c.date,
      publishedIn: 'arXiv preprint',
      domain: classified[i].domain,
      teaBlend: 'Green Tea',
      readingTimeMinutes: Math.max(2, Math.round(c.abstract.split(' ').length / 90)),
      citations: c.citations,
      rating: 0,
      brewCount: c.upvotes,
      upvotes: c.upvotes,
      isPreprint: true,
      arxivId: c.arxivId,
      url: `https://arxiv.org/abs/${c.arxivId}`,
      projectPage: c.projectPage,
      abstract: c.abstract,
      summary: { en: summary, hi: '', mr: '' },
      keyTakeaways: takeaways(c.abstract, summary),
      flashcards: flashcards(id, c.title, c.abstract),
      tags: c.keywords.length ? c.keywords : c.categories.slice(0, 4),
      practicalImpact: r?.verdict ?? '',
      source: 'live',
      origins: c.origins,
      ai: {
        score: Math.round(scores[i] * 100),
        rank: rank + 1,
        signals: signals[i],
        ...(r && { novelty: r.novelty, impact: r.impact, clarity: r.clarity, verdict: r.verdict }),
      },
      vec: vectors[i] ? quantize(vectors[i]!) : undefined,
    };
  });

  const pipeline: PipelineReport = {
    builtAt: new Date().toISOString(),
    tookMs: Date.now() - started,
    sources: reports,
    scanned,
    unique: candidates.length,
    embedded,
    reviewed: reviews.size,
    ranked: papers.length,
    models: { chat: model, embed: embedded ? embedModel() : null },
    weights: WEIGHTS,
  };
  return { papers, pipeline };
}

/* ---------- Shared access: warm memory, then the CDN copy, then a fresh build ---------- */

const TTL = 20 * 60_000;
let cached: { at: number; feed: FeedResponse } | null = null;
let building: Promise<FeedResponse> | null = null;

export function getFeed(): Promise<FeedResponse> {
  if (cached && Date.now() - cached.at < TTL) return Promise.resolve(cached.feed);
  building ??= buildFeed()
    .then((feed) => {
      cached = { at: Date.now(), feed };
      return feed;
    })
    .catch((e) => {
      if (cached) return cached.feed; // serve stale rather than fail
      throw e;
    })
    .finally(() => {
      building = null;
    });
  return building;
}

/**
 * For the other endpoints. Each serverless function has its own memory, so they
 * read the feed through the CDN-cached /api/feed before paying for a rebuild.
 */
export async function loadIndex(request: Request): Promise<FeedResponse> {
  if (cached && Date.now() - cached.at < TTL) return cached.feed;
  try {
    const res = await fetch(new URL('/api/feed', request.url), { signal: AbortSignal.timeout(8_000) });
    if (res.ok && res.headers.get('content-type')?.includes('json')) {
      const feed = (await res.json()) as FeedResponse;
      if (feed.papers?.length) {
        cached = { at: Date.now(), feed };
        return feed;
      }
    }
  } catch {
    /* fall through to a local build */
  }
  return getFeed();
}
