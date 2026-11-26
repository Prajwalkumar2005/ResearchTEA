import { Bookmark, LayoutGrid, List, Search, X } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { DOMAINS } from '../lib/meta';
import { DOMAIN_META, hueStyle } from './DomainChip';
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
  // Only areas that have papers right now, plus the one selected, so the row stays short.
  const domains = DOMAINS.filter((d) => d === 'All' || d === filter.domain || (domainCounts[d] ?? 0) > 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div role="tablist" aria-label="Feed" className="no-scrollbar flex min-w-0 flex-1 overflow-x-auto rounded-xl bg-sunken p-1 sm:flex-none">
          {FEEDS.map((f) => {
            const active = filter.feed === f.id && !filter.bookmarkedOnly;
            return (
              <button
                key={f.id}
                role="tab"
                aria-selected={active}
                onClick={() => onChange({ feed: f.id, bookmarkedOnly: false })}
                className={`flex-1 rounded-lg px-3 py-1.5 text-sm whitespace-nowrap transition sm:flex-none sm:px-3.5 ${active ? 'bg-surface font-medium shadow-sm' : 'text-muted hover:text-ink'}`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <button
            onClick={() => onChange({ bookmarkedOnly: !filter.bookmarkedOnly })}
            aria-pressed={filter.bookmarkedOnly}
            aria-label="Saved papers"
            title="Saved papers"
            className={`flex h-10 items-center gap-1.5 rounded-xl border px-3 transition ${
              filter.bookmarkedOnly ? 'border-accent bg-accent-soft text-accent-text' : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink'
            }`}
          >
            <Bookmark className={`size-4 ${filter.bookmarkedOnly ? 'fill-current' : ''}`} />
            <span className="text-sm">Saved</span>
          </button>
          <div role="group" aria-label="Layout" className="hidden h-10 items-center rounded-xl border border-line bg-surface p-1 md:flex">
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
                className={`grid h-full w-8 place-items-center rounded-lg transition ${viewMode === mode ? 'bg-sunken text-ink' : 'text-faint hover:text-ink'}`}
              >
                <Icon className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <label className="relative block">
        <span className="sr-only">Search papers</span>
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-faint" />
        <input
          ref={searchRef}
          type="search"
          value={filter.searchQuery}
          onChange={(e) => onChange({ searchQuery: e.target.value })}
          placeholder="Search a topic, or describe an idea"
          className="h-12 w-full rounded-xl border border-line bg-surface pr-10 pl-11 text-[15px] placeholder:text-faint focus:border-accent focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {filter.searchQuery ? (
          <button onClick={() => onChange({ searchQuery: '' })} className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-faint hover:text-ink" aria-label="Clear search">
            <X className="size-4" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 rounded border border-line px-1.5 font-mono text-xs text-faint sm:block">/</kbd>
        )}
      </label>

      <div role="tablist" aria-label="Research area" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {domains.map((d) => {
          const active = filter.domain === d;
          const meta = DOMAIN_META[d];
          return (
            <button
              key={d}
              role="tab"
              aria-selected={active}
              title={d === 'All' ? 'All research areas' : d}
              onClick={() => onChange({ domain: d })}
              style={hueStyle(d)}
              className={`flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm whitespace-nowrap transition ${
                active ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-ink hover:border-line-strong'
              }`}
            >
              <meta.icon className={`size-4 ${active ? '' : 'domain-ink'}`} aria-hidden />
              {meta.short}
              <span className={`text-xs tabular-nums ${active ? 'opacity-70' : 'text-faint'}`}>{domainCounts[d] ?? 0}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13px] text-faint" aria-live="polite">
        <span className="flex flex-wrap items-center gap-x-2">{status}</span>
        {isFiltered && (
          <button onClick={onReset} className="link-draw text-muted hover:text-ink">
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
