import { Bookmark, LayoutGrid, List, Search, X } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { DOMAINS } from '../lib/meta';
import type { FeedTab, FilterState, ViewMode } from '../types';

interface FilterBarProps {
  filter: FilterState;
  onChange: (patch: Partial<FilterState>) => void;
  onReset: () => void;
  domainCounts: Record<string, number>;
  status: ReactNode;
  viewMode: ViewMode;
  onViewMode: (v: ViewMode) => void;
  searchRef: Ref<HTMLInputElement>;
}

const FEEDS: { id: FeedTab; label: string }[] = [
  { id: 'trending', label: 'Top picks' },
  { id: 'foryou', label: 'For you' },
  { id: 'latest', label: 'Newest' },
  { id: 'classics', label: 'Classics' },
];

export function FilterBar({ filter, onChange, onReset, domainCounts, status, viewMode, onViewMode, searchRef }: FilterBarProps) {
  const isFiltered = filter.searchQuery !== '' || filter.domain !== 'All' || filter.bookmarkedOnly;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Feed" className="no-scrollbar flex max-w-full overflow-x-auto rounded-lg bg-sunken p-0.5">
          {FEEDS.map((f) => (
            <button
              key={f.id}
              role="tab"
              aria-selected={filter.feed === f.id && !filter.bookmarkedOnly}
              onClick={() => onChange({ feed: f.id, bookmarkedOnly: false })}
              className={`rounded-md px-3.5 py-1.5 text-sm whitespace-nowrap transition ${
                filter.feed === f.id && !filter.bookmarkedOnly ? 'bg-surface font-medium shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onChange({ bookmarkedOnly: !filter.bookmarkedOnly })}
            aria-pressed={filter.bookmarkedOnly}
            className={`flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm transition ${
              filter.bookmarkedOnly ? 'border-accent bg-accent-soft text-accent-text' : 'border-line bg-surface hover:border-line-strong'
            }`}
          >
            <Bookmark className={`size-4 ${filter.bookmarkedOnly ? 'fill-current' : ''}`} /> Saved
          </button>
          <div role="group" aria-label="Layout" className="hidden h-9 items-center rounded-lg border border-line bg-surface p-0.5 md:flex">
            {(
              [
                ['grid', LayoutGrid, 'Grid view'],
                ['list', List, 'List view'],
              ] as const
            ).map(([mode, Icon, label]) => (
              <button
                key={mode}
                onClick={() => onViewMode(mode)}
                aria-pressed={viewMode === mode}
                aria-label={label}
                title={label}
                className={`grid h-full w-8 place-items-center rounded-md transition ${viewMode === mode ? 'bg-sunken text-ink' : 'text-faint hover:text-ink'}`}
              >
                <Icon className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <label className="relative block">
        <span className="sr-only">Search papers</span>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
        <input
          ref={searchRef}
          type="search"
          value={filter.searchQuery}
          onChange={(e) => onChange({ searchQuery: e.target.value })}
          placeholder="Search by keyword or describe an idea"
          className="h-10 w-full rounded-lg border border-line bg-surface pr-9 pl-9 text-sm placeholder:text-faint focus:border-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {filter.searchQuery ? (
          <button onClick={() => onChange({ searchQuery: '' })} className="absolute top-1/2 right-1 grid size-8 -translate-y-1/2 place-items-center rounded-md text-faint hover:text-ink" aria-label="Clear search">
            <X className="size-4" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 font-mono text-xs text-faint sm:block">/</kbd>
        )}
      </label>

      <div role="tablist" aria-label="Research domain" className="no-scrollbar -mb-px flex gap-6 overflow-x-auto border-b border-line">
        {DOMAINS.map((d) => {
          const active = filter.domain === d;
          return (
            <button
              key={d}
              role="tab"
              aria-selected={active}
              onClick={() => onChange({ domain: d })}
              className={`-mb-px flex shrink-0 items-baseline gap-1.5 border-b-2 pb-3 text-sm whitespace-nowrap transition ${
                active ? 'border-ink font-medium text-ink' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {d === 'All' ? 'All domains' : d}
              <span className="text-xs text-faint tabular-nums">{domainCounts[d] ?? 0}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-muted" aria-live="polite">
        <span>{status}</span>
        {isFiltered && (
          <button onClick={onReset} className="link-draw hover:text-ink">
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
