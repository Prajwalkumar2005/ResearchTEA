import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CURATED_PAPERS } from '../data/curatedPapers';
import { ApiError, fetchFeed, fetchNotes, type Notes } from '../lib/api';
import { fetchDailyPapers } from '../lib/sources/huggingface';
import { fetchTechNews, type NewsItem } from '../lib/sources/hackernews';
import type { PipelineReport, ResearchPaper } from '../types';

const LIVE_KEY = 'researchtea:live:v2';
const KNOWN_KEY = 'researchtea:known:v2';
const NEWS_KEY = 'researchtea:news:v1';
const NOTES_KEY = 'researchtea:notes:v1';
const TTL = 30 * 60_000; // refresh the feed every 30 minutes
const KNOWN_CAP = 300;
const NOTES_CAP = 80;

type Status = 'loading' | 'ready' | 'error';
export type NotesStatus = 'idle' | 'loading' | 'ready' | 'error';

interface Cached<T> {
  at: number;
  data: T;
}
interface LiveCache {
  papers: ResearchPaper[];
  pipeline: PipelineReport | null;
}

const read = <T,>(key: string): Cached<T> | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Cached<T>) : null;
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the feed still works in memory */
  }
};

/** Lays AI-written notes over a live paper. Hand-written classics are left as they are. */
function withNotes(paper: ResearchPaper, notes: Notes | undefined): ResearchPaper {
  if (!notes || paper.source !== 'live') return paper;
  return {
    ...paper,
    summary: { en: paper.summary.en || notes.en, hi: notes.hi, mr: notes.mr },
    keyTakeaways: notes.takeaways.length ? notes.takeaways : paper.keyTakeaways,
    flashcards: notes.flashcards.length ? notes.flashcards.map((c, i) => ({ ...c, id: `${paper.id}-ai${i + 1}` })) : paper.flashcards,
  };
}

interface PapersContext {
  curated: ResearchPaper[];
  /** Papers from the most recent pipeline run, in ranked order. */
  live: ResearchPaper[];
  /** Curated plus every live paper seen before, so history and saves keep working. */
  all: ResearchPaper[];
  getPaper: (id: string) => ResearchPaper | undefined;
  status: Status;
  updatedAt: number | null;
  refresh: () => void;
  /** What the ranking pipeline did on its last run. Null when the feed came from the fallback. */
  pipeline: PipelineReport | null;
  news: NewsItem[];
  newsStatus: Status;
  /** AI study notes (translations, takeaways, flashcards) generated on request. */
  hasNotes: (id: string) => boolean;
  notesStatus: (id: string) => NotesStatus;
  requestNotes: (paper: ResearchPaper) => Promise<string | null>;
}

const Ctx = createContext<PapersContext | null>(null);

export function usePapers(): PapersContext {
  const ctx = use(Ctx);
  if (!ctx) throw new Error('usePapers must be used inside <PapersProvider>');
  return ctx;
}

export function PapersProvider({ children }: { children: ReactNode }) {
  const cachedLive = useRef(read<LiveCache>(LIVE_KEY)).current;
  const cachedNews = useRef(read<NewsItem[]>(NEWS_KEY)).current;

  const [rawLive, setLive] = useState<ResearchPaper[]>(cachedLive?.data.papers ?? []);
  const [pipeline, setPipeline] = useState<PipelineReport | null>(cachedLive?.data.pipeline ?? null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(cachedLive?.at ?? null);
  const [status, setStatus] = useState<Status>(cachedLive ? 'ready' : 'loading');
  const [known, setKnown] = useState<Record<string, ResearchPaper>>(() => read<Record<string, ResearchPaper>>(KNOWN_KEY)?.data ?? {});
  const [news, setNews] = useState<NewsItem[]>(cachedNews?.data ?? []);
  const [newsStatus, setNewsStatus] = useState<Status>(cachedNews ? 'ready' : 'loading');
  const [notes, setNotes] = useState<Record<string, Notes>>(() => read<Record<string, Notes>>(NOTES_KEY)?.data ?? {});
  const [notesState, setNotesState] = useState<Record<string, NotesStatus>>({});
  const lastFetch = useRef(cachedLive?.at ?? 0);

  const load = useCallback(async (force = false) => {
    if (!force && Date.now() - lastFetch.current < TTL) return;
    lastFetch.current = Date.now();
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 70_000);

    setStatus((s) => (s === 'ready' ? s : 'loading'));
    // The ranked feed comes from our pipeline. If the API is unreachable (for
    // example a static preview), fall back to Hugging Face directly, unranked.
    fetchFeed(ctrl.signal)
      .catch(async () => ({ papers: await fetchDailyPapers(ctrl.signal), pipeline: null }))
      .then(({ papers, pipeline }) => {
        const at = Date.now();
        setLive(papers);
        setPipeline(pipeline);
        setUpdatedAt(at);
        setStatus('ready');
        write(LIVE_KEY, { at, data: { papers, pipeline } });
        setKnown((prev) => {
          const merged = { ...prev };
          for (const p of papers) merged[p.id] = p;
          const trimmed = Object.fromEntries(
            Object.entries(merged)
              .sort(([, a], [, b]) => +new Date(b.date) - +new Date(a.date))
              .slice(0, KNOWN_CAP),
          );
          write(KNOWN_KEY, { at, data: trimmed });
          return trimmed;
        });
      })
      .catch(() => {
        lastFetch.current = 0; // allow a retry
        setStatus((s) => (s === 'ready' ? s : 'error'));
      })
      .finally(() => clearTimeout(timeout));

    fetchTechNews(ctrl.signal)
      .then((items) => {
        setNews(items);
        setNewsStatus('ready');
        write(NEWS_KEY, { at: Date.now(), data: items });
      })
      .catch(() => setNewsStatus((s) => (s === 'ready' ? s : 'error')));
  }, []);

  // Load on start, then refresh when the tab comes back after the cache expires.
  useEffect(() => {
    load();
    const onVisible = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onVisible);
    const timer = setInterval(() => load(), TTL);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(timer);
    };
  }, [load]);

  const live = useMemo(() => rawLive.map((p) => withNotes(p, notes[p.id])), [rawLive, notes]);

  const all = useMemo(() => {
    const liveIds = new Set(live.map((p) => p.id));
    const older = Object.values(known)
      .filter((p) => !liveIds.has(p.id))
      .map((p) => withNotes(p, notes[p.id]));
    return [...live, ...older, ...CURATED_PAPERS];
  }, [live, known, notes]);

  const byId = useMemo(() => new Map(all.map((p) => [p.id, p])), [all]);

  const pending = useRef(new Map<string, Promise<string | null>>());
  const requestNotes = useCallback(
    (paper: ResearchPaper): Promise<string | null> => {
      if (notes[paper.id]) return Promise.resolve(null);
      const running = pending.current.get(paper.id);
      if (running) return running;
      setNotesState((s) => ({ ...s, [paper.id]: 'loading' }));
      const job = fetchNotes(paper)
        .then((result) => {
          setNotes((prev) => {
            const next = Object.fromEntries([...Object.entries(prev).slice(-(NOTES_CAP - 1)), [paper.id, result]]);
            write(NOTES_KEY, { at: Date.now(), data: next });
            return next;
          });
          setNotesState((s) => ({ ...s, [paper.id]: 'ready' }));
          return null;
        })
        .catch((e) => {
          setNotesState((s) => ({ ...s, [paper.id]: 'error' }));
          return e instanceof ApiError && e.status !== 404 ? e.message : 'AI notes are unavailable right now.';
        })
        .finally(() => pending.current.delete(paper.id));
      pending.current.set(paper.id, job);
      return job;
    },
    [notes],
  );

  const value: PapersContext = {
    curated: CURATED_PAPERS,
    live,
    all,
    getPaper: useCallback((id: string) => byId.get(id), [byId]),
    status,
    updatedAt,
    refresh: useCallback(() => load(true), [load]),
    pipeline,
    news,
    newsStatus,
    hasNotes: useCallback((id: string) => !!notes[id], [notes]),
    notesStatus: useCallback((id: string) => (notes[id] ? 'ready' : (notesState[id] ?? 'idle')), [notes, notesState]),
    requestNotes,
  };

  return <Ctx value={value}>{children}</Ctx>;
}
