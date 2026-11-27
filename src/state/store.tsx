import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePapers } from './papers';
import type {
  CardReview,
  Flashcard,
  Highlight,
  HistoryEntry,
  ResearchPaper,
  ReviewRating,
  SupportedLanguage,
  ThemePreference,
  ViewMode,
} from '../types';
import { dayKey } from '../lib/date';
import { isDue, schedule } from '../lib/srs';
import { computeBadges, levelFor, liveStreak, nextStreak, XP, type Badge, type LevelInfo } from '../lib/progress';
import { useToast } from './toast';

const STORAGE_KEY = 'researchtea:v1';

export interface PersistedState {
  version: 1;
  bookmarks: string[];
  xp: number;
  streak: { count: number; lastDay: string | null };
  history: HistoryEntry[];
  today: { day: string; reads: string[] };
  dailyGoal: number;
  srs: Record<string, CardReview>;
  stats: { cardsReviewed: number; questionsAsked: number; languagesUsed: SupportedLanguage[] };
  awarded: string[];
  preferredLanguage: SupportedLanguage;
  theme: ThemePreference;
  viewMode: ViewMode;
  foundingClaimed: boolean;
  /** Paper reader: highlights and notes per paper. */
  highlights: Record<string, Highlight[]>;
  /** Flashcards the reader made from passages, per paper. They join the review deck. */
  customCards: Record<string, Flashcard[]>;
  /** Paper reader: the block to resume from, per paper. */
  readerPos: Record<string, string>;
  readerScale: number;
}

const DEFAULT_STATE: PersistedState = {
  version: 1,
  bookmarks: [],
  xp: 0,
  streak: { count: 0, lastDay: null },
  history: [],
  today: { day: dayKey(), reads: [] },
  dailyGoal: 3,
  srs: {},
  stats: { cardsReviewed: 0, questionsAsked: 0, languagesUsed: [] },
  awarded: [],
  preferredLanguage: 'en',
  theme: 'system',
  viewMode: 'grid',
  foundingClaimed: false,
  highlights: {},
  customCards: {},
  readerPos: {},
  readerScale: 1,
};

function load(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      stats: { ...DEFAULT_STATE.stats, ...parsed.stats },
      streak: { ...DEFAULT_STATE.streak, ...parsed.streak },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface DueCard {
  card: Flashcard;
  paper: ResearchPaper;
}

interface Store {
  state: PersistedState;
  papers: ResearchPaper[];
  streak: number;
  level: LevelInfo;
  readsToday: number;
  dueCards: DueCard[];
  badges: Badge[];
  isBookmarked: (id: string) => boolean;
  toggleBookmark: (id: string) => void;
  recordRead: (id: string) => void;
  recordLanguage: (lang: SupportedLanguage) => void;
  recordQuestion: () => void;
  reviewCard: (cardId: string, rating: ReviewRating) => void;
  setPreferredLanguage: (lang: SupportedLanguage) => void;
  setTheme: (t: ThemePreference) => void;
  setViewMode: (v: ViewMode) => void;
  setDailyGoal: (n: number) => void;
  claimFounding: () => void;
  resetProgress: () => void;
  /** The paper's own flashcards plus the ones the reader made. */
  cardsFor: (paper: ResearchPaper) => Flashcard[];
  addHighlight: (paperId: string, h: Omit<Highlight, 'id' | 'at'>) => void;
  removeHighlight: (paperId: string, id: string) => void;
  addCustomCard: (paperId: string, card: Omit<Flashcard, 'id'>) => void;
  setReaderPos: (paperId: string, blockId: string) => void;
  setReaderScale: (n: number) => void;
}

const StoreContext = createContext<Store | null>(null);

export function useStore(): Store {
  const ctx = use(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(load);
  const stateRef = useRef(state);
  stateRef.current = state;
  const toast = useToast();
  const { all: papers } = usePapers();

  // Persist + sync across tabs.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setState(load());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Celebrate newly earned badges (but not ones already earned on load).
  const badges = useMemo(() => computeBadges(state, papers), [state, papers]);
  const earnedRef = useRef<Set<string> | null>(null);
  useEffect(() => {
    const earned = new Set(badges.filter((b) => b.earned).map((b) => b.id));
    if (earnedRef.current) {
      badges
        .filter((b) => b.earned && !earnedRef.current!.has(b.id))
        .forEach((b) => toast(`Badge unlocked: ${b.name}`, { tone: 'celebrate' }));
    }
    earnedRef.current = earned;
  }, [badges, toast]);

  // Celebrate level-ups.
  const level = levelFor(state.xp);
  const levelRef = useRef(level.level);
  useEffect(() => {
    if (level.level > levelRef.current) {
      toast(`Level ${level.level} reached: ${level.name}`, { tone: 'celebrate' });
    }
    levelRef.current = level.level;
  }, [level.level, level.name, toast]);

  /** Award XP once per unique key. Returns the XP actually granted. */
  const awardOnce = (s: PersistedState, key: string, amount: number): [PersistedState, number] =>
    s.awarded.includes(key) ? [s, 0] : [{ ...s, xp: s.xp + amount, awarded: [...s.awarded, key] }, amount];

  const toggleBookmark = useCallback(
    (id: string) => {
      const saved = stateRef.current.bookmarks.includes(id);
      const willGain = !saved && !stateRef.current.awarded.includes(`save:${id}`);
      setState((s) => {
        if (s.bookmarks.includes(id)) return { ...s, bookmarks: s.bookmarks.filter((b) => b !== id) };
        const [next] = awardOnce(s, `save:${id}`, XP.firstSave);
        return { ...next, bookmarks: [id, ...next.bookmarks] };
      });
      toast(saved ? 'Removed from saved' : `Saved${willGain ? ` (+${XP.firstSave} XP)` : ''}`);
    },
    [toast],
  );

  const recordRead = useCallback(
    (id: string) => {
      const before = stateRef.current;
      const today = dayKey();
      const firstEver = !before.awarded.includes(`read:${id}`);
      const readsBefore = before.today.day === today ? before.today.reads : [];
      const hitsGoal =
        !readsBefore.includes(id) &&
        readsBefore.length + 1 === before.dailyGoal &&
        !before.awarded.includes(`goal:${today}`);

      setState((s) => {
        let next = s;
        [next] = awardOnce(next, `read:${id}`, XP.firstRead);
        const reads = next.today.day === today ? next.today.reads : [];
        next = {
          ...next,
          streak: nextStreak(next.streak, today),
          history: [{ paperId: id, at: new Date().toISOString() }, ...next.history.filter((h) => h.paperId !== id)].slice(0, 50),
          today: { day: today, reads: reads.includes(id) ? reads : [...reads, id] },
        };
        if (hitsGoal) [next] = awardOnce(next, `goal:${today}`, XP.dailyGoal);
        return next;
      });

      if (firstEver) toast(`First read of this paper (+${XP.firstRead} XP)`);
      if (hitsGoal) toast(`Daily goal reached (+${XP.dailyGoal} XP)`, { tone: 'celebrate' });
    },
    [toast],
  );

  const recordLanguage = useCallback(
    (lang: SupportedLanguage) => {
      if (stateRef.current.stats.languagesUsed.includes(lang)) return;
      const gain = lang !== 'en';
      setState((s) => {
        if (s.stats.languagesUsed.includes(lang)) return s;
        const next = { ...s, stats: { ...s.stats, languagesUsed: [...s.stats.languagesUsed, lang] } };
        return gain ? awardOnce(next, `lang:${lang}`, XP.newLanguage)[0] : next;
      });
      if (gain) toast(`Read in a new language (+${XP.newLanguage} XP)`);
    },
    [toast],
  );

  const recordQuestion = useCallback(() => {
    setState((s) => ({
      ...s,
      xp: s.xp + XP.question,
      stats: { ...s.stats, questionsAsked: s.stats.questionsAsked + 1 },
    }));
  }, []);

  const reviewCard = useCallback((cardId: string, rating: ReviewRating) => {
    setState((s) => ({
      ...s,
      xp: s.xp + XP.cardReview,
      srs: { ...s.srs, [cardId]: schedule(s.srs[cardId], rating) },
      stats: { ...s.stats, cardsReviewed: s.stats.cardsReviewed + 1 },
      streak: nextStreak(s.streak),
    }));
  }, []);

  const setPreferredLanguage = useCallback((lang: SupportedLanguage) => setState((s) => ({ ...s, preferredLanguage: lang })), []);
  const setTheme = useCallback((theme: ThemePreference) => setState((s) => ({ ...s, theme })), []);
  const setViewMode = useCallback((viewMode: ViewMode) => setState((s) => ({ ...s, viewMode })), []);
  const setDailyGoal = useCallback((n: number) => setState((s) => ({ ...s, dailyGoal: Math.min(10, Math.max(1, n)) })), []);
  const claimFounding = useCallback(() => setState((s) => ({ ...s, foundingClaimed: true })), []);
  const resetProgress = useCallback(() => {
    setState((s) => ({ ...DEFAULT_STATE, theme: s.theme, preferredLanguage: s.preferredLanguage, viewMode: s.viewMode }));
    earnedRef.current = null;
    toast('Progress reset');
  }, [toast]);

  const addHighlight = useCallback(
    (paperId: string, h: Omit<Highlight, 'id' | 'at'>) => {
      const exists = (stateRef.current.highlights[paperId] ?? []).some((x) => x.blockId === h.blockId && x.text === h.text);
      setState((s) => {
        const list = s.highlights[paperId] ?? [];
        const same = list.find((x) => x.blockId === h.blockId && x.text === h.text);
        const next: Highlight[] = same
          ? list.map((x) => (x === same ? { ...x, note: h.note ?? x.note } : x))
          : [...list, { ...h, id: `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, at: new Date().toISOString() }];
        return { ...s, xp: s.xp + (same ? 0 : XP.highlight), highlights: { ...s.highlights, [paperId]: next } };
      });
      toast(exists ? (h.note ? 'Note saved' : 'Already highlighted') : h.note ? `Saved to your notes (+${XP.highlight} XP)` : `Highlighted (+${XP.highlight} XP)`);
    },
    [toast],
  );

  const removeHighlight = useCallback((paperId: string, id: string) => {
    setState((s) => ({ ...s, highlights: { ...s.highlights, [paperId]: (s.highlights[paperId] ?? []).filter((x) => x.id !== id) } }));
  }, []);

  const addCustomCard = useCallback(
    (paperId: string, card: Omit<Flashcard, 'id'>) => {
      setState((s) => {
        const list = s.customCards[paperId] ?? [];
        const id = `${paperId}-mine-${Date.now().toString(36)}`;
        return { ...s, xp: s.xp + XP.ownCard, customCards: { ...s.customCards, [paperId]: [...list, { ...card, id }] } };
      });
      toast(`Flashcard added to your review deck (+${XP.ownCard} XP)`);
    },
    [toast],
  );

  const setReaderPos = useCallback((paperId: string, blockId: string) => {
    setState((s) => (s.readerPos[paperId] === blockId ? s : { ...s, readerPos: { ...s.readerPos, [paperId]: blockId } }));
  }, []);
  const setReaderScale = useCallback((n: number) => setState((s) => ({ ...s, readerScale: Math.min(1.3, Math.max(0.85, Math.round(n * 100) / 100)) })), []);

  const cardsFor = useCallback((paper: ResearchPaper) => [...paper.flashcards, ...(state.customCards[paper.id] ?? [])], [state.customCards]);

  const dueCards = useMemo(() => {
    const now = Date.now();
    const deckPapers = new Set([...state.bookmarks, ...state.history.map((h) => h.paperId), ...Object.keys(state.customCards)]);
    return papers
      .filter((p) => deckPapers.has(p.id))
      .flatMap((paper) => cardsFor(paper).map((card) => ({ card, paper })))
      .filter(({ card }) => isDue(state.srs[card.id], now));
  }, [state.bookmarks, state.history, state.customCards, state.srs, papers, cardsFor]);

  const value: Store = {
    state,
    papers,
    streak: liveStreak(state.streak),
    level,
    readsToday: state.today.day === dayKey() ? state.today.reads.length : 0,
    dueCards,
    badges,
    isBookmarked: (id) => state.bookmarks.includes(id),
    toggleBookmark,
    recordRead,
    recordLanguage,
    recordQuestion,
    reviewCard,
    setPreferredLanguage,
    setTheme,
    setViewMode,
    setDailyGoal,
    claimFounding,
    resetProgress,
    cardsFor,
    addHighlight,
    removeHighlight,
    addCustomCard,
    setReaderPos,
    setReaderScale,
  };

  return <StoreContext value={value}>{children}</StoreContext>;
}

