/** Small helpers shared by the endpoints. */

export const json = (data: unknown, init: { status?: number; cache?: string } = {}) =>
  new Response(JSON.stringify(data), {
    status: init.status ?? 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': init.cache ?? 'no-store' },
  });

export const fail = (status: number, error: string) => json({ error }, { status });

/** Reads a JSON body, refusing anything large enough to be abuse. */
export async function readBody<T>(request: Request, maxBytes = 24_000): Promise<T | null> {
  try {
    const raw = await request.text();
    if (raw.length > maxBytes) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Best-effort limiter that protects the free Gemini quota from one noisy client.
 * It is per warm instance, so it slows abuse rather than strictly preventing it.
 */
const hits = new Map<string, number[]>();
export function limited(request: Request, bucket: string, perMinute: number): boolean {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > perMinute;
}

/** Server-sent events over a web stream. */
export function sse(run: (send: (event: string, data: unknown) => void) => Promise<void>): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) => controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      try {
        await run(send);
      } catch (e) {
        send('error', { message: e instanceof Error ? e.message : 'Something went wrong' });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, {
    headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store, no-transform', 'x-accel-buffering': 'no' },
  });
}
