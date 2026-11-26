import { ArrowUpRight, Brain, Flame } from 'lucide-react';
import { useStore } from '../state/store';
import { usePapers } from '../state/papers';
import { timeAgo } from '../lib/date';

interface SidebarProps {
  onReview: () => void;
  onOpenProgress: () => void;
}

export function Sidebar({ onReview, onOpenProgress }: SidebarProps) {
  const { state, streak, readsToday, dueCards, level } = useStore();
  const { news, newsStatus } = usePapers();
  const goal = state.dailyGoal;
  const pct = Math.min(100, Math.round((readsToday / goal) * 100));

  return (
    <aside className="space-y-10 lg:sticky lg:top-24">
      <section aria-labelledby="day-heading" className="rounded-xl border border-line bg-surface p-5">
        <div className="flex items-baseline justify-between">
          <h2 id="day-heading" className="font-serif text-xl font-medium">
            Your day
          </h2>
          <button onClick={onOpenProgress} className="link-draw text-sm text-muted hover:text-ink">
            Progress
          </button>
        </div>

        <p className="mt-4 text-sm text-muted">
          {readsToday >= goal ? 'Daily goal reached.' : `${readsToday} of ${goal} papers read today`}
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-valuenow={readsToday} aria-valuemax={goal} aria-label="Daily reading goal">
          <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${pct}%` }} />
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line text-sm">
          <div className="bg-surface p-3">
            <dt className="flex items-center gap-1.5 text-muted">
              <Flame className={`size-3.5 ${streak ? 'fill-flame text-flame' : ''}`} /> Streak
            </dt>
            <dd className="mt-1 text-lg font-medium tabular-nums">
              {streak} {streak === 1 ? 'day' : 'days'}
            </dd>
          </div>
          <div className="bg-surface p-3">
            <dt className="text-muted">Level {level.level}</dt>
            <dd className="mt-1 text-lg font-medium tabular-nums">{state.xp} XP</dd>
          </div>
        </dl>

        <button onClick={onReview} disabled={!dueCards.length} className="btn btn-secondary mt-4 w-full">
          <Brain className="size-4" />
          {dueCards.length ? `Review ${dueCards.length} flashcard${dueCards.length === 1 ? '' : 's'}` : 'No flashcards due'}
        </button>
      </section>

      <section aria-labelledby="news-heading">
        <h2 id="news-heading" className="font-serif text-xl font-medium">
          Tech Tea
        </h2>
        <p className="mt-1 text-sm text-muted">The most discussed AI stories on Hacker News in the last two days.</p>
        {newsStatus === 'loading' && news.length === 0 ? (
          <ul className="mt-4 space-y-4" aria-label="Loading news">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="space-y-2">
                <div className="h-4 w-11/12 animate-pulse rounded bg-sunken" />
                <div className="h-3 w-1/3 animate-pulse rounded bg-sunken" />
              </li>
            ))}
          </ul>
        ) : newsStatus === 'error' && news.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Couldn't load the news right now. It will try again shortly.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {news.map((item) => (
              <li key={item.id} className="py-3.5">
                <a href={item.url} target="_blank" rel="noreferrer" className="group flex items-start gap-3">
                  <span className="flex-1 text-[15px] leading-snug group-hover:underline group-hover:decoration-line-strong group-hover:underline-offset-4">{item.title}</span>
                  <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-faint transition group-hover:text-ink" />
                </a>
                <p className="mt-1.5 flex flex-wrap gap-x-3 text-xs text-faint">
                  <span>{item.site}</span>
                  <a href={item.discussion} target="_blank" rel="noreferrer" className="hover:text-ink">
                    {item.points} points, {item.comments} comments
                  </a>
                  <span>{timeAgo(item.at)}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
}
