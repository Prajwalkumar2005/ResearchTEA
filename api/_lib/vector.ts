/** Vector and lexical retrieval maths shared by the feed pipeline and the chat endpoints. */

export function dot(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

/** Cosine similarity. Works on quantised vectors too, since it divides by both norms. */
export function cosine(a: ArrayLike<number>, b: ArrayLike<number>): number {
  const d = Math.sqrt(dot(a, a) * dot(b, b));
  return d ? dot(a, b) / d : 0;
}

/**
 * Scalar quantisation: unit-length float vector -> int8 -> base64.
 * 256 dimensions become 344 characters, so the whole index ships to the browser cheaply.
 */
export function quantize(v: ArrayLike<number>): string {
  let max = 0;
  for (let i = 0; i < v.length; i++) max = Math.max(max, Math.abs(v[i]));
  const scale = max ? 127 / max : 1;
  const q = new Int8Array(v.length);
  for (let i = 0; i < v.length; i++) q[i] = Math.round(v[i] * scale);
  return Buffer.from(q.buffer).toString('base64');
}

export function dequantize(b64: string): Int8Array {
  const buf = Buffer.from(b64, 'base64');
  return new Int8Array(buf.buffer, buf.byteOffset, buf.byteLength);
}

const STOP = new Set(
  'a an the is are was were be been of to in on for and or with by from this that these those it its how what why which who does do did can could should would about into than then their there they them as at we our paper papers show shows using use used via based new'.split(
    ' ',
  ),
);

export const tokenize = (s: string): string[] =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t));

/** Okapi BM25 over a small in-memory corpus. Returns one score per document. */
export function bm25(query: string, docs: string[], k1 = 1.4, b = 0.75): number[] {
  const tokenized = docs.map(tokenize);
  const avgLen = tokenized.reduce((s, d) => s + d.length, 0) / (docs.length || 1) || 1;
  const terms = [...new Set(tokenize(query))];
  const df = new Map<string, number>();
  for (const t of terms) df.set(t, tokenized.filter((d) => d.includes(t)).length);

  return tokenized.map((doc) => {
    let score = 0;
    for (const t of terms) {
      const n = df.get(t) ?? 0;
      if (!n) continue;
      const tf = doc.reduce((c, w) => c + (w === t ? 1 : 0), 0);
      if (!tf) continue;
      const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
      score += (idf * tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * doc.length) / avgLen));
    }
    return score;
  });
}

/**
 * Reciprocal rank fusion: merges rankings (dense + lexical) without needing
 * their scores to be on the same scale. Returns indices, best first.
 */
export function rrf(rankings: number[][], k = 60): { index: number; score: number }[] {
  const scores = new Map<number, number>();
  for (const ranking of rankings) ranking.forEach((index, rank) => scores.set(index, (scores.get(index) ?? 0) + 1 / (k + rank + 1)));
  return [...scores].map(([index, score]) => ({ index, score })).sort((a, b) => b.score - a.score);
}

/** Indices sorted by score, best first, dropping non-positive scores. */
export const rankOf = (scores: number[]): number[] =>
  scores
    .map((s, i) => [s, i] as const)
    .filter(([s]) => s > 0)
    .sort((a, b) => b[0] - a[0])
    .map(([, i]) => i);

/**
 * Maximal marginal relevance: picks items that score well and differ from
 * the ones already picked, so near-duplicate papers don't fill the top of the feed.
 */
export function mmr(scores: number[], vectors: (ArrayLike<number> | null)[], take: number, lambda = 0.78): number[] {
  const remaining = new Set(scores.map((_, i) => i));
  const picked: number[] = [];
  while (picked.length < take && remaining.size) {
    let best = -1;
    let bestScore = -Infinity;
    for (const i of remaining) {
      let redundancy = 0;
      const vi = vectors[i];
      if (vi) for (const j of picked) if (vectors[j]) redundancy = Math.max(redundancy, cosine(vi, vectors[j]!));
      const s = lambda * scores[i] - (1 - lambda) * redundancy;
      if (s > bestScore) {
        bestScore = s;
        best = i;
      }
    }
    picked.push(best);
    remaining.delete(best);
  }
  return picked;
}
