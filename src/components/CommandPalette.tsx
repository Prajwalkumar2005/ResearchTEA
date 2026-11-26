import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Bookmark, Brain, Crown, FileText, LayoutGrid, Moon, Search, Sparkles, Sun, Trophy, type LucideIcon } from 'lucide-react';
import { Dialog } from './ui/Dialog';
import { useStore } from '../state/store';
import { withViewTransition } from '../hooks/useTheme';
import type { ResearchPaper } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  isDark: boolean;
  onOpenPaper: (p: ResearchPaper) => void;
  onOpenProgress: () => void;
  onStartReview: () => void;
  onOpenFounding: () => void;
  onOpenAssistant: () => void;
  onShowSaved: () => void;
  onSearchFeed: (q: string) => void;
}

interface Item {
  id: string;
  group: 'Actions' | 'Papers';
  label: string;
  hint?: ReactNode;
  icon: LucideIcon;
  run: () => void;
}

export function CommandPalette(props: CommandPaletteProps) {
  return (
    <Dialog open={props.open} onClose={props.onClose} variant="top" label="Command palette">
      {props.open && <PaletteBody {...props} />}
    </Dialog>
  );
}

function PaletteBody({ onClose, isDark, onOpenPaper, onOpenProgress, onStartReview, onOpenFounding, onOpenAssistant, onShowSaved, onSearchFeed }: CommandPaletteProps) {
  const { papers, dueCards, setTheme } = useStore();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const items = useMemo<Item[]>(() => {
    const q = query.trim().toLowerCase();
    const close = (fn: () => void) => () => {
      onClose();
      fn();
    };

    const actions: Item[] = [
      { id: 'assistant', group: 'Actions', label: 'Ask Tea, the AI research assistant', icon: Sparkles, run: close(onOpenAssistant) },
      { id: 'review', group: 'Actions', label: 'Start flashcard review', hint: `${dueCards.length} due`, icon: Brain, run: close(onStartReview) },
      { id: 'progress', group: 'Actions', label: 'Open my progress', icon: Trophy, run: close(onOpenProgress) },
      { id: 'saved', group: 'Actions', label: 'Show saved papers', icon: Bookmark, run: close(onShowSaved) },
      {
        id: 'theme',
        group: 'Actions',
        label: isDark ? 'Switch to light theme' : 'Switch to dark theme',
        icon: isDark ? Sun : Moon,
        run: close(() => withViewTransition(() => setTheme(isDark ? 'light' : 'dark'))),
      },
      { id: 'founding', group: 'Actions', label: 'Join Founding 50', icon: Crown, run: close(onOpenFounding) },
    ].filter((a) => !q || a.label.toLowerCase().includes(q)) as Item[];

    const matched = papers
      .map((p) => {
        if (!q) return { p, score: p.brewCount / 1e6 };
        const hay = [p.title, p.authors.join(' '), p.tags.join(' '), p.domain, p.primaryAffiliation].join(' ').toLowerCase();
        const words = q.split(/\s+/);
        if (!words.every((w) => hay.includes(w))) return null;
        return { p, score: (p.title.toLowerCase().includes(q) ? 10 : 0) + p.brewCount / 1e6 };
      })
      .filter((x): x is { p: ResearchPaper; score: number } => !!x)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(
        ({ p }): Item => ({
          id: p.id,
          group: 'Papers',
          label: p.title,
          hint: p.domain,
          icon: FileText,
          run: close(() => onOpenPaper(p)),
        }),
      );

    const feed: Item[] = q
      ? [{ id: 'feed', group: 'Actions', label: `Show papers matching "${query.trim()}"`, icon: LayoutGrid, run: close(() => onSearchFeed(query.trim())) }]
      : [];

    return q ? [...matched, ...feed, ...actions] : [...actions, ...matched];
  }, [query, papers, dueCards.length, isDark, onClose, onOpenPaper, onOpenProgress, onStartReview, onOpenFounding, onOpenAssistant, onShowSaved, onSearchFeed, setTheme]);

  useEffect(() => {
    setActive(0);
  }, [query]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      items[active]?.run();
    }
  };

  let lastGroup = '';

  return (
    <div className="flex max-h-[inherit] flex-col">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="size-5 text-faint" />
        <input
          autoFocus
          data-autofocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search papers or type a command"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={items[active] ? `palette-${items[active].id}` : undefined}
          className="w-full bg-transparent py-4 text-base placeholder:text-faint focus:outline-none"
        />
        <kbd className="font-mono text-xs text-faint">esc</kbd>
      </div>

      <ul ref={listRef} id="palette-list" role="listbox" className="scroll-thin flex-1 overflow-y-auto p-2">
        {items.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">Nothing matches "{query}".</li>}
        {items.map((item, i) => {
          const header = item.group !== lastGroup ? item.group : null;
          lastGroup = item.group;
          return (
            <li key={item.id} role="presentation">
              {header && <p className="px-3 pt-3 pb-1 text-xs text-faint">{header}</p>}
              <button
                id={`palette-${item.id}`}
                role="option"
                aria-selected={i === active}
                data-index={i}
                onMouseMove={() => setActive(i)}
                onClick={item.run}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors ${
                  i === active ? 'bg-sunken text-ink' : 'text-muted'
                }`}
              >
                <item.icon className={`size-4 shrink-0 ${i === active ? 'text-ink' : 'text-faint'}`} />
                <span className="line-clamp-1 flex-1">{item.label}</span>
                {item.hint && <span className="shrink-0 text-xs text-faint">{item.hint}</span>}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-xs text-faint">
        <span>
          <kbd className="font-mono">↑↓</kbd> navigate
        </span>
        <span>
          <kbd className="font-mono">↵</kbd> open
        </span>
        <span className="ml-auto">
          <kbd className="font-mono">/</kbd> focus feed search
        </span>
      </div>
    </div>
  );
}
