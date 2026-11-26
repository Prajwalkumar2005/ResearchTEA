import { Bookmark, Brain, Compass, Flame } from 'lucide-react';
import { useStore } from '../state/store';

export type MobileTab = 'explore' | 'saved' | 'review' | 'progress';

interface MobileNavProps {
  active: MobileTab;
  onSelect: (tab: MobileTab) => void;
}

export function MobileNav({ active, onSelect }: MobileNavProps) {
  const { state, dueCards } = useStore();
  const tabs = [
    { id: 'explore', label: 'Papers', icon: Compass, count: 0 },
    { id: 'saved', label: 'Saved', icon: Bookmark, count: state.bookmarks.length },
    { id: 'review', label: 'Review', icon: Brain, count: dueCards.length },
    { id: 'progress', label: 'Progress', icon: Flame, count: 0 },
  ] as const;

  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
      <ul className="grid grid-cols-4">
        {tabs.map((t) => {
          const isActive = active === t.id;
          return (
            <li key={t.id}>
              <button
                onClick={() => onSelect(t.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex h-14 w-full flex-col items-center justify-center gap-1 text-[11px] transition ${isActive ? 'text-ink' : 'text-faint'}`}
              >
                <t.icon className="size-5" strokeWidth={isActive ? 2.2 : 1.8} />
                {t.label}
                {t.count > 0 && (
                  <span className="absolute top-2 left-[calc(50%+6px)] grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-medium text-accent-ink">{t.count}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
