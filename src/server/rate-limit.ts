import 'server-only';
import { headers } from 'next/headers';

const hits = new Map<string, number[]>();

/**
 * Small in-memory sliding window, enough to slow down form spam on a single
 * instance. Swap for a shared store (e.g. Upstash) if traffic grows.
 */
export async function isRateLimited(
  bucket: string,
  limit = 5,
  windowMs = 10 * 60 * 1000
) {
  const h = await headers();
  const ip =
    h.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    h.get('x-real-ip') ||
    'local';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > limit;
}
