import React from 'react';
import { 
  Filter, 
  ArrowUpDown, 
  LayoutGrid, 
  List, 
  RotateCcw, 
  Sparkles,
  BookMarked,
  Search,
  Check
} from 'lucide-react';
import { Domain, TeaBlend, SortOption, FilterState, SupportedLanguage } from '../types';

interface FilterBarProps {
  filter: FilterState;
  onFilterChange: (newFilter: Partial<FilterState>) => void;
  onResetFilters: () => void;
  totalFilteredCount: number;
  totalCount: number;
}

const DOMAINS: Domain[] = [
  'All',
  'Generative AI',
  'Large Language Models',
  'Computer Vision',
  'Robotics & Embodied',
  'Systems & Infra',
  'Quantum Computing',
  'Bio-AI & Health'
];

const TEA_BLENDS: { id: TeaBlend; label: string; icon: string; desc: string }[] = [
  { id: 'All', label: 'All Blends', icon: '☕', desc: 'All papers' },
  { id: 'Quick Sip', label: 'Quick Sip', icon: '⚡', desc: '≤ 3 min briefs' },
  { id: 'Green Tea', label: 'Green Tea', icon: '🍵', desc: 'Fresh preprints' },
  { id: 'Black Tea', label: 'Black Tea', icon: '☕', desc: 'Foundational classics' },
  { id: 'Steeped Deep', label: 'Steeped Deep', icon: '📖', desc: 'Deep dive architectures' },
  { id: 'Herbal Blend', label: 'Herbal Blend', icon: '🌿', desc: 'Interdisciplinary' },
];

export const FilterBar: React.FC<FilterBarProps> = ({
  filter,
  onFilterChange,
  onResetFilters,
  totalFilteredCount,
  totalCount,
}) => {
  const isFiltered = 
    filter.searchQuery !== '' ||
    filter.domain !== 'All' ||
    filter.teaBlend !== 'All' ||
    filter.language !== 'all' ||
    filter.timeRange !== 'all' ||
    filter.bookmarkedOnly;

  return (
    <div className="bg-white/80 dark:bg-stone-900/80 backdrop-blur-md rounded-2xl border border-tea-200/80 dark:border-stone-800 shadow-sm p-4 sm:p-5 space-y-4">
      
      {/* Search and Main Controls Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        
        {/* Search input with count */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={filter.searchQuery}
            onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
            placeholder="Search papers by title, abstract, authors, keywords..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-tea-50/60 dark:bg-stone-800/80 border border-tea-200 dark:border-stone-700/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-600 dark:text-stone-100 placeholder:text-stone-400 transition"
          />
        </div>

        {/* Sort, View mode & Bookmarked toggle */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          
          {/* Sort Dropdown */}
          <div className="relative flex items-center">
            <div className="flex items-center gap-1.5 px-3 py-2 bg-tea-50/80 dark:bg-stone-800/80 border border-tea-200 dark:border-stone-700/80 rounded-xl text-xs font-medium text-stone-700 dark:text-stone-300">
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <select
                value={filter.sortBy}
                onChange={(e) => onFilterChange({ sortBy: e.target.value as SortOption })}
                className="bg-transparent focus:outline-none cursor-pointer pr-1 text-stone-800 dark:text-stone-200"
              >
                <option value="trending" className="dark:bg-stone-900">🔥 Trending (Most Brewed)</option>
                <option value="newest" className="dark:bg-stone-900">✨ Newest First</option>
                <option value="citations" className="dark:bg-stone-900">📈 Highest Citations</option>
                <option value="readingTimeAsc" className="dark:bg-stone-900">⚡ Shortest Brew Time</option>
                <option value="rating" className="dark:bg-stone-900">⭐ Top Community Rating</option>
              </select>
            </div>
          </div>

          {/* Bookmarked Filter Pill */}
          <button
            onClick={() => onFilterChange({ bookmarkedOnly: !filter.bookmarkedOnly })}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
              filter.bookmarkedOnly
                ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                : 'bg-tea-50/80 dark:bg-stone-800/80 text-stone-700 dark:text-stone-300 border-tea-200 dark:border-stone-700/80 hover:bg-tea-100 dark:hover:bg-stone-700'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>Saved Only</span>
          </button>

          {/* View Mode Toggle (Desktop & Tablet) */}
          <div className="hidden sm:flex items-center bg-tea-100/70 dark:bg-stone-800 border border-tea-200/80 dark:border-stone-700 rounded-xl p-0.5">
            <button
              onClick={() => onFilterChange({ viewMode: 'grid' })}
              className={`p-1.5 rounded-lg transition ${
                filter.viewMode === 'grid'
                  ? 'bg-white dark:bg-stone-700 text-amber-700 dark:text-amber-300 shadow-sm'
                  : 'text-stone-500 hover:text-stone-700 dark:hover:text-stone-300'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => onFilterChange({ viewMode: 'list' })}
              className={`p-1.5 rounded-lg transition ${
                filter.viewMode === 'list'
                  ? 'bg-white dark:bg-stone-700 text-amber-700 dark:text-amber-300 shadow-sm'
                  : 'text-stone-500 hover:text-stone-700 dark:hover:text-stone-300'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* Domain Category Filter Pills */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
            <Filter className="w-3 h-3 text-amber-600" /> Research Domains
          </span>
          <span className="text-xs text-stone-400">
            Showing <strong className="text-amber-700 dark:text-amber-400 font-bold">{totalFilteredCount}</strong> of {totalCount} papers
          </span>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar scroll-smooth">
          {DOMAINS.map((domain) => {
            const isSelected = filter.domain === domain;
            return (
              <button
                key={domain}
                onClick={() => onFilterChange({ domain })}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 shadow-sm'
                    : 'bg-tea-50 dark:bg-stone-800/80 text-stone-600 dark:text-stone-300 hover:bg-tea-100 dark:hover:bg-stone-700 border border-tea-200/50 dark:border-stone-700/60'
                }`}
              >
                {domain}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tea Blend (Reading Style / Depth) Pills & Language Filter */}
      <div className="pt-2 border-t border-tea-200/60 dark:border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Tea Blends */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 shrink-0">
            Tea Blend:
          </span>
          <div className="flex gap-1.5">
            {TEA_BLENDS.map((blend) => {
              const isSelected = filter.teaBlend === blend.id;
              return (
                <button
                  key={blend.id}
                  onClick={() => onFilterChange({ teaBlend: blend.id })}
                  title={blend.desc}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                    isSelected
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-400/60 shadow-sm'
                      : 'bg-tea-50 dark:bg-stone-800/60 text-stone-600 dark:text-stone-400 hover:bg-tea-100 dark:hover:bg-stone-700 border border-tea-200/40 dark:border-stone-700/40'
                  }`}
                >
                  <span>{blend.icon}</span>
                  <span>{blend.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Filters: Language Availability & Reset */}
        <div className="flex items-center justify-between md:justify-end gap-3 text-xs">
          
          <div className="flex items-center gap-1.5 text-stone-500 dark:text-stone-400">
            <span>Summary:</span>
            {(['all', 'en', 'hi', 'mr'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => onFilterChange({ language: lang })}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase transition ${
                  filter.language === lang
                    ? 'bg-amber-600 text-white'
                    : 'bg-tea-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-tea-200 dark:hover:bg-stone-700'
                }`}
              >
                {lang === 'all' ? 'All' : lang}
              </button>
            ))}
          </div>

          {isFiltered && (
            <button
              onClick={onResetFilters}
              className="flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400 hover:underline font-semibold"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}

        </div>

      </div>

    </div>
  );
};
