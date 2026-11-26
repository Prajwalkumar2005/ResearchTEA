import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { Sidebar } from './components/Sidebar';
import { FilterBar } from './components/FilterBar';
import { PaperCard } from './components/PaperCard';
import { PaperListItem } from './components/PaperListItem';
import { PaperDetailModal } from './components/PaperDetailModal';
import { FoundingModal } from './components/FoundingModal';
import { CommandPalette } from './components/CommandPalette';
import { ProgressDrawer } from './components/ProgressDrawer';
import { ReviewSession } from './components/ReviewSession';
import { MobileNav, type MobileTab } from './components/MobileNav';
import { Footer } from './components/Footer';
import { PipelinePanel } from './components/PipelinePanel';
import { Assistant, AssistantLauncher } from './components/Assistant';
import { useStore } from './state/store';
import { usePapers } from './state/papers';
import { useToast } from './state/toast';
import { useTheme } from './hooks/useTheme';
import { useHotkeys } from './hooks/useHotkeys';
import { sharePaper } from './lib/share';
import { fetchQueryVec } from './lib/api';
import { centroid, cosine, decodeVec, stats } from './lib/vector';
import { DOMAINS } from './lib/meta';
import { timeAgo } from './lib/date';
import type { FilterState, ResearchPaper } from './types';

const INITIAL_FILTER: FilterState = {
  feed: 'trending',
  searchQuery: '',
  domain: 'All',
  bookmarkedOnly: false,
};

type Panel = null | 'palette' | 'progress' | 'review' | 'founding' | 'assistant';

const HEADINGS = { trending: 'Today’s top picks', foryou: 'For you', latest: 'Newest papers', classics: 'Classics' } as const;

const SUBHEADS = {
  trending: 'Ranked by AI for novelty, impact and buzz.',
  foryou: 'Picked to match what you read and save.',
  latest: 'Fresh from arXiv, newest first.',
  classics: 'Landmark papers, in three languages.',
} as const;

/** Papers shown before "Show more", so the page stays short and scannable. */
const PAGE = 12;

export default function App() {
  const { state, recordRead, toggleBookmark, setViewMode } = useStore();
  const { live, curated, getPaper, status, updatedAt, refresh, pipeline } = usePapers();
  const toast = useToast();
  const isDark = useTheme(state.theme);

  const [filter, setFilter] = useState<FilterState>(INITIAL_FILTER);
  // Kept as an id so the open paper picks up AI notes the moment they arrive.
  const [selectedId, setSelected] = useState<string | null>(null);
  const selected = selectedId ? (getPaper(selectedId) ?? null) : null;
  const [panel, setPanel] = useState<Panel>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const feedRef = useRef<HTMLElement>(null);

  // A shared link (?paper=id) opens once that paper is available, live ones after the feed loads.
  const deepLinkId = useRef(new URLSearchParams(window.location.search).get('paper'));
  useEffect(() => {
    const id = deepLinkId.current;
    if (!id) return;
    const p = getPaper(id);
    if (p) {
      deepLinkId.current = null;
      setSelected(p.id);
      recordRead(p.id);
    }
  }, [getPaper, recordRead]);

  const patchFilter = useCallback((patch: Partial<FilterState>) => setFilter((f) => ({ ...f, ...patch })), []);

  const setUrlPaper = (id: string | null) => {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set('paper', id);
    else url.searchParams.delete('paper');
    history.replaceState(null, '', url);
  };

  const openPaper = useCallback(
    (p: ResearchPaper) => {
      setPanel(null);
      setSelected(p.id);
      setUrlPaper(p.id);
      recordRead(p.id);
    },
    [recordRead],
  );

  const closePaper = useCallback(() => {
    setSelected(null);
    setUrlPaper(null);
  }, []);

  const onShare = useCallback(
    async (p: ResearchPaper) => {
      const r = await sharePaper(p);
      if (r === 'copied') toast('Link copied');
      if (r === 'failed') toast('Could not copy the link');
    },
    [toast],
  );

  const scrollToFeed = () => feedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  useHotkeys({
    'mod+k': () => setPanel((p) => (p === 'palette' ? null : 'palette')),
    '/': () => {
      searchRef.current?.focus();
      searchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
  });

  // The pipeline returns papers already ranked. Without it, fall back to upvotes.
  const trending = useMemo(() => (pipeline ? live : live.toSorted((a, b) => (b.upvotes ?? 0) - (a.upvotes ?? 0))), [live, pipeline]);

  // Today's paper: the top-ranked live paper; a classic only when the feed is unavailable.
  const featured = trending[0] ?? curated.find((p) => p.isFeatured) ?? curated[0];

  const deferredQuery = useDeferredValue(filter.searchQuery);
  const readIds = useMemo(() => new Set(state.history.map((h) => h.paperId)), [state.history]);

  // Recommender: the reader's taste is the centroid of the papers they read or saved.
  const taste = useMemo(() => {
    const ids = new Set([...state.bookmarks, ...state.history.map((h) => h.paperId)]);
    const vectors = [...ids].map((id) => getPaper(id)?.vec).filter((v): v is string => !!v);
    return centroid(vectors.map(decodeVec));
  }, [state.bookmarks, state.history, getPaper]);

  const forYou = useMemo(() => {
    if (!taste) return [];
    return live
      .filter((p) => p.vec && !readIds.has(p.id))
      .map((p) => ({ p, score: cosine(taste, decodeVec(p.vec!)) }))
      .sort((a, b) => b.score - a.score)
      .map((x) => x.p);
  }, [taste, live, readIds]);

  const source = useMemo(() => {
    if (filter.bookmarkedOnly) return state.bookmarks.map((id) => getPaper(id)).filter((p): p is ResearchPaper => !!p);
    if (filter.feed === 'trending') return trending;
    if (filter.feed === 'foryou') return forYou;
    if (filter.feed === 'latest') return live.toSorted((a, b) => +new Date(b.date) - +new Date(a.date));
    return curated.toSorted((a, b) => b.brewCount - a.brewCount);
  }, [filter.bookmarkedOnly, filter.feed, state.bookmarks, getPaper, trending, forYou, live, curated]);

  // Semantic search: after a pause in typing, embed the query once and compare it
  // in the browser with the paper vectors. Keyword matches show immediately.
  const [queryVec, setQueryVec] = useState<{ q: string; vec: Int8Array } | null>(null);
  const searchText = deferredQuery.trim();
  const canEmbed = !!pipeline?.models.embed;
  useEffect(() => {
    if (!canEmbed || searchText.length < 3) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      fetchQueryVec(searchText, ctrl.signal)
        .then((vec) => setQueryVec({ q: searchText, vec: decodeVec(vec) }))
        .catch(() => {}); // keyword results stay on screen
    }, 450);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [searchText, canEmbed]);
  const semantic = queryVec?.q === searchText && searchText.length >= 3 ? queryVec.vec : null;

  // Search applies before the domain tabs so their counts stay accurate.
  const searched = useMemo(() => {
    const words = searchText.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return source;
    const keyword = (p: ResearchPaper) => {
      const hay = [p.title, p.abstract, p.primaryAffiliation, p.domain, ...p.authors, ...p.tags].join(' ').toLowerCase();
      return words.every((w) => hay.includes(w));
    };
    if (!semantic) return source.filter(keyword);

    // Keep keyword matches, plus papers whose meaning is unusually close to the query.
    const scored = source.map((p) => ({ p, hit: keyword(p), sim: p.vec ? cosine(semantic, decodeVec(p.vec)) : 0 }));
    const { mean, std } = stats(scored.filter((x) => x.sim).map((x) => x.sim));
    const cutoff = mean + 1.1 * std;
    return scored
      .filter((x) => x.hit || (x.sim > 0 && x.sim >= cutoff))
      .sort((a, b) => b.sim + (b.hit ? 0.04 : 0) - (a.sim + (a.hit ? 0.04 : 0)))
      .map((x) => x.p);
  }, [source, searchText, semantic]);

  const domainCounts = useMemo(() => {
    const counts: Record<string, number> = { All: searched.length };
    for (const d of DOMAINS) if (d !== 'All') counts[d] = searched.filter((p) => p.domain === d).length;
    return counts;
  }, [searched]);

  const visible = filter.domain === 'All' ? searched : searched.filter((p) => p.domain === filter.domain);

  // Paging restarts whenever the feed, area or search changes.
  const pageKey = `${filter.feed}|${filter.domain}|${filter.bookmarkedOnly}|${searchText}`;
  const [page, setPage] = useState({ key: pageKey, n: PAGE });
  if (page.key !== pageKey) setPage({ key: pageKey, n: PAGE });
  const limit = page.key === pageKey ? page.n : PAGE;
  const shown = visible.slice(0, limit);
  const remaining = visible.length - shown.length;

  const isStale = deferredQuery !== filter.searchQuery;
  const isLiveFeed = !filter.bookmarkedOnly && filter.feed !== 'classics';
  const loadingLive = isLiveFeed && status === 'loading' && live.length === 0;
  const failedLive = isLiveFeed && status === 'error' && live.length === 0;

  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const statusLine = filter.bookmarkedOnly ? (
    plural(visible.length, 'saved paper')
  ) : searchText && isLiveFeed ? (
    <>
      {plural(visible.length, 'result')}
      {semantic && (
        <span className="inline-flex items-center gap-1 text-accent-text">
          <Sparkles className="size-3.5" aria-hidden /> matched by meaning
        </span>
      )}
    </>
  ) : isLiveFeed ? (
    <>
      <span>{plural(visible.length, 'paper')}</span>
      {updatedAt && (
        <>
          <span aria-hidden>·</span>
          <span>updated {timeAgo(new Date(updatedAt).toISOString())}</span>
        </>
      )}
      <button onClick={refresh} className="inline-flex items-center gap-1 text-muted hover:text-ink" aria-label="Refresh papers">
        <RefreshCw className="size-3.5" />
      </button>
    </>
  ) : (
    plural(visible.length, 'paper')
  );

  const openAssistant = useCallback(() => setPanel('assistant'), []);

  const mobileTab: MobileTab = panel === 'review' ? 'review' : panel === 'progress' ? 'progress' : filter.bookmarkedOnly ? 'saved' : 'explore';

  const onMobileSelect = (tab: MobileTab) => {
    if (tab === 'review') setPanel('review');
    else if (tab === 'progress') setPanel('progress');
    else {
      setPanel(null);
      patchFilter({ bookmarkedOnly: tab === 'saved' });
      if (tab === 'saved') scrollToFeed();
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const itemProps = (p: ResearchPaper) => ({
    paper: p,
    language: state.preferredLanguage,
    isBookmarked: state.bookmarks.includes(p.id),
    isRead: readIds.has(p.id),
    onToggleBookmark: toggleBookmark,
    onOpen: openPaper,
    onShare,
  });

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#feed" className="btn btn-primary sr-only z-50 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to papers
      </a>

      <Navbar
        savedOnly={filter.bookmarkedOnly}
        onToggleSaved={() => {
          patchFilter({ bookmarkedOnly: !filter.bookmarkedOnly });
          scrollToFeed();
        }}
        onOpenPalette={() => setPanel('palette')}
        onOpenProgress={() => setPanel('progress')}
        onOpenFounding={() => setPanel('founding')}
      />

      <HeroSection featured={featured} liveCount={live.length} loading={status === 'loading' && live.length === 0} onRead={openPaper} onBrowse={scrollToFeed} />

      <PipelinePanel />

      <main id="feed" ref={feedRef} className="mx-auto grid w-full max-w-7xl flex-1 scroll-mt-16 gap-14 px-5 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <h2 className="font-serif text-3xl font-medium sm:text-4xl">{filter.bookmarkedOnly ? 'Saved papers' : HEADINGS[filter.feed]}</h2>
          <p className="mt-2 text-muted">{filter.bookmarkedOnly ? 'Your reading list. Their flashcards join your reviews.' : SUBHEADS[filter.feed]}</p>

          <div className="mt-7">
            <FilterBar
              filter={filter}
              onChange={patchFilter}
              onReset={() => setFilter((f) => ({ ...INITIAL_FILTER, feed: f.feed }))}
              domainCounts={domainCounts}
              status={statusLine}
              viewMode={state.viewMode}
              onViewMode={setViewMode}
              searchRef={searchRef}
            />
          </div>

          <div className={`mt-6 transition-opacity duration-200 ${isStale ? 'opacity-60' : ''}`}>
            {loadingLive ? (
              <div className="grid gap-4 md:grid-cols-2" aria-label="Loading papers">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="space-y-3 rounded-xl border border-line bg-surface p-6">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-sunken" />
                    <div className="h-5 w-11/12 animate-pulse rounded bg-sunken" />
                    <div className="h-5 w-2/3 animate-pulse rounded bg-sunken" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-sunken" />
                    <div className="space-y-2 pt-3">
                      <div className="h-3 w-full animate-pulse rounded bg-sunken" />
                      <div className="h-3 w-full animate-pulse rounded bg-sunken" />
                      <div className="h-3 w-4/5 animate-pulse rounded bg-sunken" />
                    </div>
                  </div>
                ))}
              </div>
            ) : failedLive ? (
              <div className="rounded-xl border border-dashed border-line-strong px-6 py-16 text-center">
                <h3 className="font-serif text-xl font-medium">Couldn't reach the live feed</h3>
                <p className="mx-auto mt-2 max-w-sm text-muted">Check your connection and try again. The classics are always available.</p>
                <div className="mt-6 flex justify-center gap-3">
                  <button onClick={refresh} className="btn btn-primary">
                    Try again
                  </button>
                  <button onClick={() => patchFilter({ feed: 'classics' })} className="btn btn-secondary">
                    Read the classics
                  </button>
                </div>
              </div>
            ) : visible.length > 0 ? (
              <>
                {state.viewMode === 'grid' ? (
                  <div className="grid gap-5 md:grid-cols-2">
                    {shown.map((p) => (
                      <PaperCard key={p.id} {...itemProps(p)} />
                    ))}
                  </div>
                ) : (
                  <div className="divide-y divide-line border-y border-line">
                    {shown.map((p) => (
                      <PaperListItem key={p.id} {...itemProps(p)} />
                    ))}
                  </div>
                )}
                {remaining > 0 && (
                  <div className="mt-8 flex flex-col items-center gap-2">
                    <button onClick={() => setPage({ key: pageKey, n: limit + PAGE })} className="btn btn-secondary h-11 w-full px-6 sm:w-auto">
                      Show more papers
                    </button>
                    <p className="text-[13px] text-faint">
                      Showing {shown.length} of {visible.length}
                    </p>
                  </div>
                )}
              </>
            ) : filter.feed === 'foryou' && !filter.bookmarkedOnly && !searchText && filter.domain === 'All' ? (
              <div className="rounded-xl border border-dashed border-line-strong px-6 py-16 text-center">
                <h3 className="font-serif text-xl font-medium">{taste ? 'You’re all caught up' : 'This feed learns from what you read'}</h3>
                <p className="mx-auto mt-2 max-w-sm text-muted">
                  {taste
                    ? 'You have read every paper that matches your interests today. New ones arrive with the next refresh.'
                    : 'Open or save a few papers. ResearchTea then finds unread papers with a similar meaning and lists them here.'}
                </p>
                <button onClick={() => patchFilter({ feed: 'trending' })} className="btn btn-secondary mt-6">
                  Browse today’s top picks
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-line-strong px-6 py-16 text-center">
                <h3 className="font-serif text-xl font-medium">
                  {filter.bookmarkedOnly && state.bookmarks.length === 0 ? 'Nothing saved yet' : 'No papers match'}
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-muted">
                  {filter.bookmarkedOnly && state.bookmarks.length === 0
                    ? 'Use the bookmark on any paper to keep it here.'
                    : 'Try another search or domain.'}
                </p>
                <button onClick={() => setFilter(INITIAL_FILTER)} className="btn btn-secondary mt-6">
                  Show today’s top picks
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4">
          <Sidebar onReview={() => setPanel('review')} onOpenProgress={() => setPanel('progress')} />
        </div>
      </main>

      <Footer />

      <PaperDetailModal paper={selected} onClose={closePaper} onOpenPaper={openPaper} />
      <CommandPalette
        open={panel === 'palette'}
        onClose={() => setPanel(null)}
        isDark={isDark}
        onOpenPaper={openPaper}
        onOpenProgress={() => setPanel('progress')}
        onStartReview={() => setPanel('review')}
        onOpenFounding={() => setPanel('founding')}
        onOpenAssistant={openAssistant}
        onShowSaved={() => {
          patchFilter({ bookmarkedOnly: true });
          scrollToFeed();
        }}
        onSearchFeed={(q) => {
          patchFilter({ searchQuery: q, bookmarkedOnly: false });
          scrollToFeed();
        }}
      />
      <ProgressDrawer open={panel === 'progress'} onClose={() => setPanel(null)} onOpenPaper={openPaper} onStartReview={() => setPanel('review')} />
      <ReviewSession open={panel === 'review'} onClose={() => setPanel(null)} />
      <FoundingModal open={panel === 'founding'} onClose={() => setPanel(null)} />
      <Assistant open={panel === 'assistant'} onClose={() => setPanel(null)} onOpenPaper={openPaper} />
      {panel !== 'assistant' && <AssistantLauncher onOpen={openAssistant} />}

      <MobileNav active={mobileTab} onSelect={onMobileSelect} />
    </div>
  );
}
