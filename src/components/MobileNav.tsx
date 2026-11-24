import React from 'react';
import { Home, Bookmark, TrendingUp, Zap, Sparkles } from 'lucide-react';

interface MobileNavProps {
  activeTab: 'explore' | 'bookmarks' | 'techtea' | 'progress';
  onTabChange: (tab: 'explore' | 'bookmarks' | 'techtea' | 'progress') => void;
  bookmarkedCount: number;
  streakDays: number;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeTab,
  onTabChange,
  bookmarkedCount,
  streakDays,
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 dark:bg-stone-950/95 backdrop-blur-md border-t border-tea-200/80 dark:border-stone-800 py-1.5 px-3">
      <div className="flex items-center justify-around">
        
        {/* Explore */}
        <button
          onClick={() => onTabChange('explore')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition ${
            activeTab === 'explore'
              ? 'text-amber-700 dark:text-amber-400 font-bold'
              : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px]">Explore</span>
        </button>

        {/* Bookmarks */}
        <button
          onClick={() => onTabChange('bookmarks')}
          className={`relative flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition ${
            activeTab === 'bookmarks'
              ? 'text-amber-700 dark:text-amber-400 font-bold'
              : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <Bookmark className="w-5 h-5" />
          {bookmarkedCount > 0 && (
            <span className="absolute top-0 right-3 bg-amber-600 text-white text-[9px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center">
              {bookmarkedCount}
            </span>
          )}
          <span className="text-[10px]">Saved</span>
        </button>

        {/* Tech Tea */}
        <button
          onClick={() => onTabChange('techtea')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition ${
            activeTab === 'techtea'
              ? 'text-amber-700 dark:text-amber-400 font-bold'
              : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <TrendingUp className="w-5 h-5" />
          <span className="text-[10px]">Tech Tea</span>
        </button>

        {/* Progress / Streaks */}
        <button
          onClick={() => onTabChange('progress')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition ${
            activeTab === 'progress'
              ? 'text-amber-700 dark:text-amber-400 font-bold'
              : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
          }`}
        >
          <Zap className="w-5 h-5" />
          <span className="text-[10px]">{streakDays}d Streak</span>
        </button>

      </div>
    </nav>
  );
};
