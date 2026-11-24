import React from 'react';
import { 
  Coffee, 
  Bookmark, 
  Flame, 
  Zap, 
  Moon, 
  Sun, 
  Globe2, 
  Crown,
  Search,
  X
} from 'lucide-react';
import { SupportedLanguage } from '../types';

interface NavbarProps {
  streakDays: number;
  xpPoints: number;
  bookmarkedCount: number;
  preferredLanguage: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenBookmarks: () => void;
  onOpenFoundingModal: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  streakDays,
  xpPoints,
  bookmarkedCount,
  preferredLanguage,
  onLanguageChange,
  isDarkMode,
  onToggleDarkMode,
  onOpenBookmarks,
  onOpenFoundingModal,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-tea-50/90 dark:bg-stone-950/90 backdrop-blur-md border-b border-tea-200/60 dark:border-stone-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Logo and Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 text-white shadow-sm shadow-amber-900/20">
            <Coffee className="w-5 h-5 text-amber-50" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
                Research<span className="text-amber-700 dark:text-amber-400">Tea</span>
              </span>
              <span className="hidden sm:inline-block text-[11px] font-semibold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full border border-amber-300/40 dark:border-amber-800/40">
                ☕ v0.1 MVP
              </span>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 hidden sm:block">
              Stay curious. Stay relevant.
            </p>
          </div>
        </div>

        {/* Global Quick Search (Desktop) */}
        <div className="hidden md:flex flex-1 max-w-md mx-4 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search 250M+ papers, authors, topics..."
            className="w-full pl-9 pr-8 py-1.5 text-sm bg-white/80 dark:bg-stone-900/80 border border-tea-200 dark:border-stone-800 rounded-full focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-600 dark:text-stone-100 placeholder:text-stone-400 transition"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Actions & Stats */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Streak pill */}
          <div 
            title="Current Daily Reading Streak"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-900/50 text-orange-700 dark:text-orange-400 text-xs font-semibold cursor-default"
          >
            <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
            <span>{streakDays}d Streak</span>
          </div>

          {/* XP pill */}
          <div 
            title="Earned Research XP"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-700 dark:text-amber-400 text-xs font-semibold cursor-default"
          >
            <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{xpPoints} XP</span>
          </div>

          {/* Bookmarks Counter */}
          <button
            onClick={onOpenBookmarks}
            className="relative p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-tea-200/50 dark:hover:bg-stone-800 transition"
            title="View Saved Teas"
          >
            <Bookmark className="w-4 h-4" />
            {bookmarkedCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                {bookmarkedCount}
              </span>
            )}
          </button>

          {/* Language Selector */}
          <div className="relative group">
            <button 
              className="flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-lg bg-tea-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-tea-200 dark:hover:bg-stone-700 transition"
              title="Change Preferred AI Explanation Language"
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span className="uppercase">{preferredLanguage}</span>
            </button>
            <div className="absolute right-0 mt-1 hidden group-hover:block w-32 bg-white dark:bg-stone-900 border border-tea-200 dark:border-stone-800 rounded-xl shadow-lg py-1 z-50 text-xs">
              <button
                onClick={() => onLanguageChange('en')}
                className={`w-full text-left px-3 py-1.5 hover:bg-amber-50 dark:hover:bg-stone-800 ${preferredLanguage === 'en' ? 'font-bold text-amber-700 dark:text-amber-400' : ''}`}
              >
                English
              </button>
              <button
                onClick={() => onLanguageChange('hi')}
                className={`w-full text-left px-3 py-1.5 hover:bg-amber-50 dark:hover:bg-stone-800 ${preferredLanguage === 'hi' ? 'font-bold text-amber-700 dark:text-amber-400' : ''}`}
              >
                हिन्दी (Hindi)
              </button>
              <button
                onClick={() => onLanguageChange('mr')}
                className={`w-full text-left px-3 py-1.5 hover:bg-amber-50 dark:hover:bg-stone-800 ${preferredLanguage === 'mr' ? 'font-bold text-amber-700 dark:text-amber-400' : ''}`}
              >
                मराठी (Marathi)
              </button>
            </div>
          </div>

          {/* Theme Switcher */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-tea-200/50 dark:hover:bg-stone-800 transition"
            title={isDarkMode ? 'Switch to Warm Tea Light' : 'Switch to Dark Espresso'}
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Founding 50 CTA */}
          <button
            onClick={onOpenFoundingModal}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white text-xs font-semibold shadow-sm shadow-amber-900/20 active:scale-95 transition"
          >
            <Crown className="w-3.5 h-3.5 text-amber-200" />
            <span>Founding 50</span>
          </button>

        </div>
      </div>
    </header>
  );
};
