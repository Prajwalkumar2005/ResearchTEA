import type { ResearchPaper } from '../types';
import type { PersistedState } from '../state/store';
import { dayKey, daysBetween } from './date';

export const XP = {
  firstRead: 20,
  firstSave: 5,
  cardReview: 5,
  question: 2,
  newLanguage: 10,
  dailyGoal: 30,
  highlight: 2,
  ownCard: 5,
} as const;

const LEVEL_NAMES = [
  'Tea Taster',
  'Leaf Sorter',
  'Brew Apprentice',
  'Steep Scholar',
  'Blend Researcher',
  'Tea Master',
  'Grand Brewmaster',
];

/** XP needed to reach level n (1-based). Level 1 = 0 XP, then 100, 250, 450, 700… */
const threshold = (n: number) => (n <= 1 ? 0 : 50 * (n - 1) * (n + 2) / 2);

export interface LevelInfo {
  level: number;
  name: string;
  current: number; // xp into this level
  needed: number; // xp span of this level
  progress: number; // 0..1
}

export function levelFor(xp: number): LevelInfo {
  let level = 1;
  while (xp >= threshold(level + 1)) level++;
  const base = threshold(level);
  const span = threshold(level + 1) - base;
  return {
    level,
    name: LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)],
    current: xp - base,
    needed: span,
    progress: (xp - base) / span,
  };
}

/** Streak shown to the user: broken streaks display as 0. */
export function liveStreak(s: PersistedState['streak'], today = dayKey()): number {
  if (!s.lastDay) return 0;
  return daysBetween(s.lastDay, today) <= 1 ? s.count : 0;
}

export function nextStreak(s: PersistedState['streak'], today = dayKey()): PersistedState['streak'] {
  if (s.lastDay === today) return s;
  const gap = s.lastDay ? daysBetween(s.lastDay, today) : Infinity;
  return { count: gap === 1 ? s.count + 1 : 1, lastDay: today };
}

export type BadgeIcon = 'cup' | 'books' | 'compass' | 'languages' | 'cards' | 'message' | 'flame' | 'crown' | 'highlighter';

export interface Badge {
  id: string;
  icon: BadgeIcon;
  name: string;
  description: string;
  earned: boolean;
}

export function computeBadges(state: PersistedState, papers: ResearchPaper[]): Badge[] {
  const readIds = new Set(state.history.map((h) => h.paperId));
  const domains = new Set(papers.filter((p) => readIds.has(p.id)).map((p) => p.domain));
  return [
    { id: 'first-sip', icon: 'cup', name: 'First Sip', description: 'Read your first paper', earned: readIds.size >= 1 },
    { id: 'bookworm', icon: 'books', name: 'Bookworm', description: 'Read 5 different papers', earned: readIds.size >= 5 },
    { id: 'explorer', icon: 'compass', name: 'Explorer', description: 'Read papers in 4 domains', earned: domains.size >= 4 },
    { id: 'polyglot', icon: 'languages', name: 'Polyglot', description: 'Read summaries in English, Hindi and Marathi', earned: state.stats.languagesUsed.length >= 3 },
    { id: 'card-shark', icon: 'cards', name: 'Card Shark', description: 'Review 10 flashcards', earned: state.stats.cardsReviewed >= 10 },
    { id: 'curious', icon: 'message', name: 'Curious Mind', description: 'Ask 5 questions', earned: state.stats.questionsAsked >= 5 },
    { id: 'on-fire', icon: 'flame', name: 'On Fire', description: 'Keep a 3-day streak', earned: state.streak.count >= 3 },
    {
      id: 'close-reader',
      icon: 'highlighter',
      name: 'Close Reader',
      description: 'Highlight 5 passages in the reader',
      earned: Object.values(state.highlights ?? {}).reduce((n, list) => n + list.length, 0) >= 5,
    },
    { id: 'founder', icon: 'crown', name: 'Founding Member', description: 'Claim a Founding 50 pass', earned: state.foundingClaimed },
  ];
}
