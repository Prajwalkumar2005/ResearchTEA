/** Client-side vector maths over the int8 embeddings that ship with the feed. */

const cache = new Map<string, Int8Array>();

/** base64 -> Int8Array, memoised because the same paper vectors are compared many times. */
export function decodeVec(b64: string): Int8Array {
  let v = cache.get(b64);
  if (!v) {
    const bin = atob(b64);
    v = new Int8Array(bin.length);
    for (let i = 0; i < bin.length; i++) v[i] = (bin.charCodeAt(i) << 24) >> 24;
    if (cache.size > 2000) cache.clear();
    cache.set(b64, v);
  }
  return v;
}

export function cosine(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const d = Math.sqrt(na * nb);
  return d ? dot / d : 0;
}

/** Mean of unit-scaled vectors: the reader's "taste" from the papers they read and saved. */
export function centroid(vectors: ArrayLike<number>[]): Float32Array | null {
  if (!vectors.length) return null;
  const out = new Float32Array(vectors[0].length);
  for (const v of vectors) {
    let norm = 0;
    for (let i = 0; i < v.length; i++) norm += v[i] * v[i];
    norm = Math.sqrt(norm) || 1;
    for (let i = 0; i < v.length; i++) out[i] += v[i] / norm;
  }
  return out;
}

/** Mean and standard deviation, used to pick a similarity cut-off relative to the corpus. */
export function stats(values: number[]): { mean: number; std: number } {
  if (!values.length) return { mean: 0, std: 0 };
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const std = Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length);
  return { mean, std };
}
