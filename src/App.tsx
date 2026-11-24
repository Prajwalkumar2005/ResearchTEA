import React, { useState, useMemo, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TechTeaTicker } from './components/TechTeaTicker';
import { FilterBar } from './components/FilterBar';
import { PaperCard } from './components/PaperCard';
import { PaperListItem } from './components/PaperListItem';
import { PaperDetailModal } from './components/PaperDetailModal';
import { FoundingModal } from './components/FoundingModal';
import { MobileNav } from './components/MobileNav';
import { Footer } from './components/Footer';
import { MOCK_PAPERS } from './data/mockPapers';
import { FilterState, ResearchPaper, SupportedLanguage } from './types';
import { Coffee, SearchX, RotateCcw, Flame, Zap, Award, Sparkles } from 'lucide-react';

const INITIAL_FILTER: FilterState = {
  searchQuery: '',
  domain: 'All',
  teaBlend: 'All',
  language: 'all',
  sortBy: 'trending',
  timeRange: 'all',
  bookmarkedOnly: false,
  viewMode: 'grid',
};

export const App: React.FC = () => {
  const [papers] = useState<ResearchPaper[]>(MOCK_PAPERS);
  const [filter, setFilter] = useState<FilterState>(INITIAL_FILTER);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(['paper-1', 'paper-2']);
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguage>('en');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });
  const [selectedPaper, setSelectedPaper] = useState<ResearchPaper | null>(null);
  const [isFoundingOpen, setIsFoundingOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'explore' | 'bookmarks' | 'techtea' | 'progress'>('explore');
  const [streakDays, setStreakDays] = useState(3);
  const [xpPoints, setXpPoints] = useState(180);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Show a toast helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Toggle bookmark handler with reward
  const handleToggleBookmark = (id: string) => {
    setBookmarkedIds((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        showToast('Removed from Saved Teas');
        return prev.filter((item) => item !== id);
      } else {
        setXpPoints((x) => x + 15);
        showToast('☕ Saved to reading list! (+15 XP)');
        return [...prev, id];
      }
    });
  };

  // Mobile tab sync
  const handleMobileTabChange = (tab: 'explore' | 'bookmarks' | 'techtea' | 'progress') => {
    setMobileTab(tab);
    if (tab === 'bookmarks') {
      setFilter((prev) => ({ ...prev, bookmarkedOnly: true }));
      window.scrollTo({ top: 350, behavior: 'smooth' });
    } else if (tab === 'explore') {
      setFilter((prev) => ({ ...prev, bookmarkedOnly: false }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tab === 'progress') {
      setIsFoundingOpen(true);
    } else if (tab === 'techtea') {
      window.scrollTo({ top: 70, behavior: 'smooth' });
    }
  };

  // Update filter helper
  const handleFilterChange = (newValues: Partial<FilterState>) => {
    setFilter((prev) => ({ ...prev, ...newValues }));
  };

  // Reset filters
  const handleResetFilters = () => {
    setFilter(INITIAL_FILTER);
  };

  // Filter and Sort calculation
  const filteredPapers = useMemo(() => {
    return papers
      .filter((paper) => {
        // Domain match
        if (filter.domain !== 'All' && paper.domain !== filter.domain) {
          return false;
        }

        // Tea blend match
        if (filter.teaBlend !== 'All' && paper.teaBlend !== filter.teaBlend) {
          return false;
        }

        // Bookmark filter
        if (filter.bookmarkedOnly && !bookmarkedIds.includes(paper.id)) {
          return false;
        }

        // Search query
        if (filter.searchQuery.trim()) {
          const q = filter.searchQuery.toLowerCase();
          const matchTitle = paper.title.toLowerCase().includes(q);
          const matchAbstract = paper.abstract.toLowerCase().includes(q);
          const matchAuthors = paper.authors.some((a) => a.toLowerCase().includes(q));
          const matchTags = paper.tags.some((t) => t.toLowerCase().includes(q));
          const matchAffiliation = paper.primaryAffiliation.toLowerCase().includes(q);

          if (!matchTitle && !matchAbstract && !matchAuthors && !matchTags && !matchAffiliation) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        switch (filter.sortBy) {
          case 'trending':
            return b.brewCount - a.brewCount;
          case 'newest':
            return new Date(b.date).getTime() - new Date(a.date).getTime();
          case 'citations':
            return b.citations - a.citations;
          case 'readingTimeAsc':
            return a.readingTimeMinutes - b.readingTimeMinutes;
          case 'rating':
            return b.rating - a.rating;
          default:
            return 0;
        }
      });
  }, [papers, filter, bookmarkedIds]);

  const featuredPaper = papers[0];

  return (
    <div className="min-h-screen flex flex-col bg-tea-50 dark:bg-stone-950 text-stone-800 dark:text-stone-100 transition-colors pb-16 md:pb-0 font-sans">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-8 right-4 md:right-8 z-50 bg-stone-900 text-white dark:bg-amber-100 dark:text-stone-900 px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs sm:text-sm font-semibold border border-stone-700 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-400 dark:text-amber-700" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navigation */}
      <Navbar
        streakDays={streakDays}
        xpPoints={xpPoints}
        bookmarkedCount={bookmarkedIds.length}
        preferredLanguage={preferredLanguage}
        onLanguageChange={(lang) => {
          setPreferredLanguage(lang);
          showToast(`Preferred summary language set to ${lang.toUpperCase()}`);
        }}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onOpenBookmarks={() => {
          setFilter((prev) => ({ ...prev, bookmarkedOnly: !prev.bookmarkedOnly }));
        }}
        onOpenFoundingModal={() => setIsFoundingOpen(true)}
        searchQuery={filter.searchQuery}
        onSearchChange={(q) => handleFilterChange({ searchQuery: q })}
      />

      {/* Tech Tea Live Ticker */}
      <TechTeaTicker />

      {/* Hero Section */}
      <HeroSection
        featuredPaper={featuredPaper}
        onReadFeatured={(p) => {
          setSelectedPaper(p);
          setXpPoints((x) => x + 25);
          showToast('Fresh paper brewed! (+25 XP)');
        }}
        totalPapersCount={papers.length}
      />

      {/* Main Exploration Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 flex items-center gap-2">
              <span>Fresh Discoveries</span>
              <span className="text-sm font-sans font-normal text-stone-500">
                ({filteredPapers.length} results)
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Personalized research feed filtered by domain, depth, and reading duration.
            </p>
          </div>

          {filter.bookmarkedOnly && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 text-xs font-semibold self-start sm:self-auto">
              <span>Showing Saved Only</span>
              <button
                onClick={() => handleFilterChange({ bookmarkedOnly: false })}
                className="hover:underline font-bold"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Dynamic Filter & Sort Bar */}
        <FilterBar
          filter={filter}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
          totalFilteredCount={filteredPapers.length}
          totalCount={papers.length}
        />

        {/* Content View: Grid or List */}
        {filteredPapers.length > 0 ? (
          filter.viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPapers.map((paper) => (
                <PaperCard
                  key={paper.id}
                  paper={paper}
                  isBookmarked={bookmarkedIds.includes(paper.id)}
                  onToggleBookmark={handleToggleBookmark}
                  onOpenDetails={(p) => {
                    setSelectedPaper(p);
                    setXpPoints((x) => x + 20);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPapers.map((paper) => (
                <PaperListItem
                  key={paper.id}
                  paper={paper}
                  isBookmarked={bookmarkedIds.includes(paper.id)}
                  onToggleBookmark={handleToggleBookmark}
                  onOpenDetails={(p) => {
                    setSelectedPaper(p);
                    setXpPoints((x) => x + 20);
                  }}
                />
              ))}
            </div>
          )
        ) : (
          /* Empty State */
          <div className="text-center py-16 px-4 bg-white/60 dark:bg-stone-900/60 rounded-3xl border border-dashed border-tea-200 dark:border-stone-800 max-w-lg mx-auto space-y-3">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 dark:bg-stone-800 flex items-center justify-center text-amber-700">
              <SearchX className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
              No matching research found
            </h3>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              We couldn't find any papers matching your current search or filter combination.
            </p>
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold shadow-sm transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          </div>
        )}

      </main>

      {/* Detail Modal / Drawer */}
      <PaperDetailModal
        paper={selectedPaper}
        onClose={() => setSelectedPaper(null)}
        isBookmarked={selectedPaper ? bookmarkedIds.includes(selectedPaper.id) : false}
        onToggleBookmark={handleToggleBookmark}
        preferredLanguage={preferredLanguage}
      />

      {/* Founding 50 Modal */}
      <FoundingModal
        isOpen={isFoundingOpen}
        onClose={() => setIsFoundingOpen(false)}
      />

      {/* Mobile Sticky Tab Navigation */}
      <MobileNav
        activeTab={mobileTab}
        onTabChange={handleMobileTabChange}
        bookmarkedCount={bookmarkedIds.length}
        streakDays={streakDays}
      />

      {/* Footer */}
      <Footer />

    </div>
  );
};

export default App;
