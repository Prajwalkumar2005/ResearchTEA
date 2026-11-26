import { Bookmark, Check, Flame, Monitor, Moon, Search, Sun } from 'lucide-react';
import { useStore } from '../state/store';
import { withViewTransition } from '../hooks/useTheme';
import { LANGUAGES } from '../lib/meta';
import { Popover } from './ui/Popover';
import { Logo } from './Logo';
import type { ThemePreference } from '../types';

interface NavbarProps {
  savedOnly: boolean;
  onToggleSaved: () => void;
  onOpenPalette: () => void;
  onOpenProgress: () => void;
  onOpenFounding: () => void;
}

const THEME_ORDER: ThemePreference[] = ['light', 'dark', 'system'];
const THEME_ICON = { light: Sun, dark: Moon, system: Monitor };
const THEME_LABEL = { light: 'Light', dark: 'Dark', system: 'System' };

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

export function Navbar({ savedOnly, onToggleSaved, onOpenPalette, onOpenProgress, onOpenFounding }: NavbarProps) {
  const { state, streak, setPreferredLanguage, setTheme } = useStore();
  const ThemeIcon = THEME_ICON[state.theme];
  const nextTheme = THEME_ORDER[(THEME_ORDER.indexOf(state.theme) + 1) % THEME_ORDER.length];
  const lang = LANGUAGES.find((l) => l.id === state.preferredLanguage)!;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 sm:px-8">
        <a href="/" aria-label="ResearchTea home" className="shrink-0">
          <Logo />
        </a>

        <button
          onClick={onOpenPalette}
          className="mx-auto hidden h-9 w-full max-w-sm items-center gap-2.5 rounded-lg border border-line bg-surface px-3 text-sm text-faint transition hover:border-line-strong md:flex"
        >
          <Search className="size-4" />
          <span className="flex-1 text-left">Search papers and actions</span>
          <kbd className="font-mono text-[11px]">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
        </button>

        <nav aria-label="Account" className="ml-auto flex items-center gap-1 md:ml-0">
          <button onClick={onOpenPalette} className="icon-btn md:hidden" aria-label="Search">
            <Search className="size-[18px]" />
          </button>

          <button
            onClick={onOpenProgress}
            className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted transition hover:bg-sunken hover:text-ink"
            aria-label={`Your progress: ${streak} day streak, ${state.xp} XP`}
          >
            <Flame className={`size-4 ${streak > 0 ? 'fill-flame text-flame' : ''}`} />
            <span className="tabular-nums">{streak}</span>
            <span className="hidden xl:inline">day streak</span>
          </button>

          <button
            onClick={onToggleSaved}
            aria-pressed={savedOnly}
            className={`icon-btn relative hidden sm:inline-grid ${savedOnly ? 'bg-accent-soft text-accent-text' : ''}`}
            aria-label={`Saved papers (${state.bookmarks.length})`}
            title="Saved papers"
          >
            <Bookmark className={`size-[18px] ${savedOnly ? 'fill-current' : ''}`} />
            {state.bookmarks.length > 0 && (
              <span className="absolute top-1 right-1 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-accent px-0.5 text-[9px] font-semibold text-accent-ink">
                {state.bookmarks.length}
              </span>
            )}
          </button>

          <Popover
            trigger={({ popoverTarget, ref }) => (
              <button ref={ref} popoverTarget={popoverTarget} className="flex h-9 items-center rounded-lg px-2.5 text-sm text-muted transition hover:bg-sunken hover:text-ink" title="Summary language">
                <span lang={lang.id}>{lang.native}</span>
              </button>
            )}
          >
            {(close) => (
              <div role="menu" aria-label="Summary language">
                <p className="px-2.5 pt-1 pb-1.5 text-xs text-faint">Summaries in</p>
                {LANGUAGES.map((l) => (
                  <button
                    key={l.id}
                    role="menuitemradio"
                    aria-checked={state.preferredLanguage === l.id}
                    onClick={() => {
                      setPreferredLanguage(l.id);
                      close();
                    }}
                    className="flex w-full items-center justify-between gap-4 rounded-md px-2.5 py-2 text-left hover:bg-sunken"
                  >
                    <span lang={l.id}>{l.native}</span>
                    {state.preferredLanguage === l.id && <Check className="size-4 text-accent-text" />}
                  </button>
                ))}
              </div>
            )}
          </Popover>

          <button
            onClick={() => withViewTransition(() => setTheme(nextTheme))}
            className="icon-btn"
            title={`Theme: ${THEME_LABEL[state.theme]}`}
            aria-label={`Theme: ${THEME_LABEL[state.theme]}. Switch to ${THEME_LABEL[nextTheme]}`}
          >
            <ThemeIcon className="size-[18px]" />
          </button>

          <button onClick={onOpenFounding} className={`btn ml-2 hidden whitespace-nowrap xl:inline-flex ${state.foundingClaimed ? 'btn-secondary' : 'btn-primary'}`}>
            {state.foundingClaimed ? 'Founding member' : 'Join Founding 50'}
          </button>
        </nav>
      </div>
    </header>
  );
}
