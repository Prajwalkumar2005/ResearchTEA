import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { Dialog } from './ui/Dialog';
import { Flashcard, RatingBar } from './Flashcard';
import { useStore, type DueCard } from '../state/store';
import { useHotkeys } from '../hooks/useHotkeys';
import { XP } from '../lib/progress';
import type { ReviewRating } from '../types';

interface ReviewSessionProps {
  open: boolean;
  onClose: () => void;
}

export function ReviewSession({ open, onClose }: ReviewSessionProps) {
  return (
    <Dialog open={open} onClose={onClose} label="Flashcard review" className="sm:max-w-2xl">
      {open && <Session onClose={onClose} />}
    </Dialog>
  );
}

function Session({ onClose }: { onClose: () => void }) {
  const { dueCards, state, reviewCard } = useStore();
  // Snapshot the queue when the session starts; "again" cards go to the back.
  const [queue, setQueue] = useState<DueCard[]>(() => dueCards.slice(0, 20));
  const [total] = useState(queue.length);
  const [done, setDone] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const current = queue[0];

  const rate = (r: ReviewRating) => {
    if (!current) return;
    reviewCard(current.card.id, r);
    setFlipped(false);
    setQueue((q) => (r === 'again' ? [...q.slice(1), q[0]] : q.slice(1)));
    if (r !== 'again') setDone((d) => d + 1);
  };

  useHotkeys(
    {
      ' ': () => setFlipped((f) => !f),
      '1': () => flipped && rate('again'),
      '2': () => flipped && rate('good'),
      '3': () => flipped && rate('easy'),
    },
    !!current,
  );

  return (
    <div className="flex max-h-[inherit] flex-col">
      <header className="flex items-center gap-4 border-b border-line px-6 py-4">
        <div className="flex-1">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-xl font-medium">Flashcard review</h2>
            <span className="text-[13px] text-muted tabular-nums">
              {done} of {total}
            </span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-sunken">
            <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${total ? (done / total) * 100 : 100}%` }} />
          </div>
        </div>
        <button onClick={onClose} className="icon-btn -mr-2" aria-label="Close review">
          <X className="size-5" />
        </button>
      </header>

      <div className="scroll-thin flex-1 overflow-y-auto p-6 sm:p-8">
        {current ? (
          <div className="mx-auto max-w-xl space-y-4">
            <Flashcard card={current.card} caption={current.paper.title} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />
            {flipped ? (
              <RatingBar review={state.srs[current.card.id]} onRate={rate} />
            ) : (
              <button data-autofocus onClick={() => setFlipped(true)} className="btn btn-primary h-11 w-full">
                Show answer
              </button>
            )}
          </div>
        ) : (
          <div className="py-10 text-center">
            <CheckCircle2 className="mx-auto size-10 animate-pop text-accent-text" />
            <h3 className="mt-4 font-serif text-2xl font-medium">{total ? 'Review done' : 'Nothing due right now'}</h3>
            <p className="mx-auto mt-2 max-w-sm text-muted">
              {total
                ? `You reviewed ${total} card${total === 1 ? '' : 's'} and earned at least ${total * XP.cardReview} XP. Each comes back when you're close to forgetting it.`
                : 'Read or save a paper to add its flashcards to your deck.'}
            </p>
            <button data-autofocus onClick={onClose} className="btn btn-primary mt-6 h-11 px-6">
              Back to papers
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
