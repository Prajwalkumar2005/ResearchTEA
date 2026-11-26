import { Check, X } from 'lucide-react';
import { Dialog } from './ui/Dialog';
import { LogoMark } from './Logo';
import { useStore } from '../state/store';
import { FOUNDING_CLAIMED_BASELINE, FOUNDING_TOTAL } from '../lib/meta';

interface FoundingModalProps {
  open: boolean;
  onClose: () => void;
}

const PERKS = [
  'Summaries in English, Hindi and Marathi',
  'Unlimited questions with Ask This Paper',
  'Spaced-repetition flashcards on every device',
  'A Founding badge and a direct line to the roadmap',
];

export function FoundingModal({ open, onClose }: FoundingModalProps) {
  const { state, claimFounding } = useStore();
  const claimed = FOUNDING_CLAIMED_BASELINE + (state.foundingClaimed ? 1 : 0);
  const left = FOUNDING_TOTAL - claimed;

  return (
    <Dialog open={open} onClose={onClose} label="Founding 50 access" className="sm:max-w-md">
      <div className="relative overflow-y-auto p-7 sm:p-8">
        <button onClick={onClose} className="icon-btn absolute top-4 right-4" aria-label="Close">
          <X className="size-5" />
        </button>

        <LogoMark className="size-9" />

        {state.foundingClaimed ? (
          <>
            <h2 className="mt-5 font-serif text-[1.75rem] leading-tight font-medium">You're Founding member {claimed}.</h2>
            <p className="mt-3 leading-relaxed text-muted">
              Your place is held in this browser. When accounts open, sign in here and your 12 months of Premium will be attached to it.
            </p>
            <button onClick={onClose} className="btn btn-primary mt-7 h-11 w-full">
              Back to papers
            </button>
          </>
        ) : (
          <>
            <h2 className="mt-5 font-serif text-[1.75rem] leading-tight font-medium">Founding 50: a year of Premium, free.</h2>
            <p className="mt-3 leading-relaxed text-muted">
              The first 50 eligible students, engineers and researchers get 12 months of Premium in return for early feedback.
            </p>

            <ul className="mt-6 space-y-2.5">
              {PERKS.map((p) => (
                <li key={p} className="flex gap-3 text-[15px]">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent-text" />
                  {p}
                </li>
              ))}
            </ul>

            <div className="mt-7 border-t border-line pt-5">
              <div className="flex items-baseline justify-between text-sm">
                <span>
                  <strong className="font-medium tabular-nums">{left}</strong> <span className="text-muted">of {FOUNDING_TOTAL} places left</span>
                </span>
                <span className="text-muted">
                  <s>₹4,999 a year</s> then free for 12 months
                </span>
              </div>
              <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-sunken">
                <div className="h-full rounded-full bg-accent" style={{ width: `${(claimed / FOUNDING_TOTAL) * 100}%` }} />
              </div>
            </div>

            <button onClick={claimFounding} className="btn btn-primary mt-6 h-11 w-full">
              Claim my Founding place
            </button>
            <p className="mt-3 text-center text-xs text-faint">No card needed. Launch pricing may change.</p>
          </>
        )}
      </div>
    </Dialog>
  );
}
