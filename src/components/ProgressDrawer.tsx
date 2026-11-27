import { BookOpen, Brain, Compass, Coffee, Crown, Flame, Highlighter, Languages, Layers, MessageCircle, Minus, Plus, X, type LucideIcon } from 'lucide-react';
import { Dialog } from './ui/Dialog';
import { useStore } from '../state/store';
import { timeAgo } from '../lib/date';
import type { BadgeIcon } from '../lib/progress';
import type { ResearchPaper } from '../types';

interface ProgressDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenPaper: (p: ResearchPaper) => void;
  onStartReview: () => void;
}

const BADGE_ICONS: Record<BadgeIcon, LucideIcon> = {
  cup: Coffee,
  books: BookOpen,
  compass: Compass,
  languages: Languages,
  cards: Layers,
  message: MessageCircle,
  flame: Flame,
  crown: Crown,
  highlighter: Highlighter,
};

export function ProgressDrawer({ open, onClose, onOpenPaper, onStartReview }: ProgressDrawerProps) {
  const { state, papers, streak, level, readsToday, dueCards, badges, resetProgress, setDailyGoal } = useStore();
  const byId = new Map(papers.map((p) => [p.id, p]));
  const history = state.history.flatMap((h) => {
    const paper = byId.get(h.paperId);
    return paper ? [{ ...h, paper }] : [];
  });
  const earned = badges.filter((b) => b.earned).length;

  return (
    <Dialog open={open} onClose={onClose} variant="sheet" label="Your progress">
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="font-serif text-2xl font-medium">Your progress</h2>
          <button onClick={onClose} className="icon-btn -mr-2" aria-label="Close">
            <X className="size-5" />
          </button>
        </header>

        <div className="scroll-thin flex-1 space-y-9 overflow-y-auto px-6 py-6">
          <section>
            <div className="flex items-baseline justify-between">
              <p className="font-serif text-xl font-medium">
                Level {level.level}, {level.name}
              </p>
              <p className="text-sm text-muted tabular-nums">{state.xp} XP</p>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sunken">
              <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${Math.round(level.progress * 100)}%` }} />
            </div>
            <p className="mt-2 text-[13px] text-muted tabular-nums">
              {level.needed - level.current} XP to level {level.level + 1}
            </p>
          </section>

          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
            {[
              { k: 'Day streak', v: streak },
              { k: 'Read today', v: `${readsToday} of ${state.dailyGoal}` },
              { k: 'Cards reviewed', v: state.stats.cardsReviewed },
            ].map((s) => (
              <div key={s.k} className="bg-surface p-3.5">
                <dt className="text-[13px] text-muted">{s.k}</dt>
                <dd className="mt-1 text-lg font-medium tabular-nums">{s.v}</dd>
              </div>
            ))}
          </dl>

          <section className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-medium">Daily goal</h3>
              <p className="text-[13px] text-muted">Papers a day. Reaching it adds 30 XP.</p>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setDailyGoal(state.dailyGoal - 1)} disabled={state.dailyGoal <= 1} className="icon-btn border border-line disabled:opacity-40" aria-label="Decrease daily goal">
                <Minus className="size-4" />
              </button>
              <span className="w-8 text-center font-medium tabular-nums">{state.dailyGoal}</span>
              <button onClick={() => setDailyGoal(state.dailyGoal + 1)} disabled={state.dailyGoal >= 10} className="icon-btn border border-line disabled:opacity-40" aria-label="Increase daily goal">
                <Plus className="size-4" />
              </button>
            </div>
          </section>

          <button
            onClick={() => {
              onClose();
              onStartReview();
            }}
            disabled={dueCards.length === 0}
            className="btn btn-primary h-11 w-full"
          >
            <Brain className="size-4" />
            {dueCards.length ? `Review ${dueCards.length} flashcard${dueCards.length === 1 ? '' : 's'}` : 'No flashcards due'}
          </button>

          <section>
            <h3 className="flex items-baseline justify-between font-medium">
              Badges <span className="text-[13px] font-normal text-muted tabular-nums">{earned} of {badges.length}</span>
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2">
              {badges.map((b) => {
                const Icon = BADGE_ICONS[b.icon];
                return (
                  <li key={b.id} className={`flex items-start gap-3 rounded-lg border p-3 ${b.earned ? 'border-accent/40 bg-accent-soft' : 'border-line'}`}>
                    <Icon className={`mt-0.5 size-4 shrink-0 ${b.earned ? 'text-accent-text' : 'text-faint'}`} />
                    <span>
                      <span className={`block text-sm font-medium ${b.earned ? '' : 'text-muted'}`}>{b.name}</span>
                      <span className="block text-xs text-faint">{b.description}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <h3 className="font-medium">Reading history</h3>
            {history.length === 0 ? (
              <p className="mt-2 text-sm text-muted">Papers you open will show here.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {history.slice(0, 12).map((h) => (
                  <li key={h.paperId}>
                    <button
                      onClick={() => {
                        onClose();
                        onOpenPaper(h.paper);
                      }}
                      className="group flex w-full items-baseline gap-3 py-2.5 text-left"
                    >
                      <span className="line-clamp-1 flex-1 text-sm group-hover:text-accent-text">{h.paper.title}</span>
                      <span className="shrink-0 text-xs text-faint">{timeAgo(h.at)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <p className="border-t border-line pt-5 text-[13px] text-muted">
            Progress is saved in this browser.{' '}
            <button
              onClick={() => {
                if (confirm('Reset XP, streak, history, saved papers and flashcard progress in this browser?')) resetProgress();
              }}
              className="underline underline-offset-2 hover:text-danger"
            >
              Reset progress
            </button>
          </p>
        </div>
      </div>
    </Dialog>
  );
}
