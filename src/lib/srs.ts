import type { CardReview, ReviewRating } from '../types';

const DAY = 86_400_000;

/**
 * A small SM-2–style scheduler.
 * again → see it again in this session (10 minutes), ease drops
 * good  → interval grows by ease
 * easy  → interval grows faster, ease rises
 */
export function schedule(prev: CardReview | undefined, rating: ReviewRating, now = Date.now()): CardReview {
  const ease = prev?.ease ?? 2.5;
  const interval = prev?.interval ?? 0;
  const reps = (prev?.reps ?? 0) + 1;

  if (rating === 'again') {
    return { due: new Date(now + 10 * 60_000).toISOString(), interval: 0, ease: Math.max(1.3, ease - 0.2), reps };
  }
  if (rating === 'good') {
    const next = interval === 0 ? 1 : Math.round(interval * ease);
    return { due: new Date(now + next * DAY).toISOString(), interval: next, ease, reps };
  }
  const next = interval === 0 ? 4 : Math.round(interval * ease * 1.3);
  return { due: new Date(now + next * DAY).toISOString(), interval: next, ease: ease + 0.15, reps };
}

export const isDue = (r: CardReview | undefined, now = Date.now()): boolean =>
  !r || new Date(r.due).getTime() <= now;

export const describeNext = (prev: CardReview | undefined, rating: ReviewRating): string => {
  const next = schedule(prev, rating, 0);
  if (next.interval === 0) return '10m';
  return next.interval === 1 ? '1 day' : `${next.interval} days`;
};
