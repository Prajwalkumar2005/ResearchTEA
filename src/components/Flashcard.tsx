import { RotateCw } from 'lucide-react';
import { describeNext } from '../lib/srs';
import type { CardReview, Flashcard as FlashcardType, ReviewRating } from '../types';

interface FlashcardProps {
  card: FlashcardType;
  flipped: boolean;
  onFlip: () => void;
  caption?: string;
}

export function Flashcard({ card, flipped, onFlip, caption }: FlashcardProps) {
  return (
    <div className="flip-scene">
      <button
        onClick={onFlip}
        data-flipped={flipped}
        aria-label={flipped ? 'Show question' : 'Reveal answer'}
        className="flip-card relative grid min-h-64 w-full text-left focus-visible:outline-offset-4"
      >
        {(['front', 'back'] as const).map((side) => (
          <div
            key={side}
            aria-hidden={(side === 'back') !== flipped}
            className={`flip-face flex flex-col justify-between rounded-xl border p-6 [grid-area:1/1] sm:p-8 ${
              side === 'front' ? 'border-line-strong bg-surface' : 'flip-back border-accent/40 bg-accent-soft'
            }`}
          >
            <div className="flex items-center justify-between gap-3 text-[13px] text-muted">
              <span>{card.tag}</span>
              {caption && <span className="max-w-[60%] truncate text-faint">{caption}</span>}
            </div>
            <div className="py-6">
              <p className={`mb-3 text-[13px] ${side === 'front' ? 'text-muted' : 'text-accent-text'}`}>{side === 'front' ? 'Question' : 'Answer'}</p>
              {side === 'front' ? (
                <p className="font-serif text-2xl leading-snug font-medium text-balance">{card.front}</p>
              ) : (
                <p className="text-[17px] leading-relaxed text-pretty">{card.back}</p>
              )}
            </div>
            <p className="flex items-center gap-1.5 text-xs text-faint">
              <RotateCw className="size-3" />
              {side === 'front' ? 'Click or press Space to see the answer' : 'Click to see the question'}
            </p>
          </div>
        ))}
      </button>
    </div>
  );
}

interface RatingBarProps {
  review: CardReview | undefined;
  onRate: (r: ReviewRating) => void;
}

const RATINGS: { id: ReviewRating; label: string; key: string }[] = [
  { id: 'again', label: 'Again', key: '1' },
  { id: 'good', label: 'Good', key: '2' },
  { id: 'easy', label: 'Easy', key: '3' },
];

export function RatingBar({ review, onRate }: RatingBarProps) {
  return (
    <div className="grid animate-toast-in grid-cols-3 gap-2">
      {RATINGS.map((r) => (
        <button key={r.id} onClick={() => onRate(r.id)} className={`btn flex-col gap-0 py-2.5 ${r.id === 'good' ? 'btn-primary' : 'btn-secondary'} ${r.id === 'again' ? 'text-danger' : ''}`}>
          {r.label}
          <span className="text-xs font-normal opacity-70">
            {describeNext(review, r.id)}, key {r.key}
          </span>
        </button>
      ))}
    </div>
  );
}
