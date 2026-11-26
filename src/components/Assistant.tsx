import { Sparkles, X } from 'lucide-react';
import { Dialog } from './ui/Dialog';
import { Chat } from './Chat';
import { usePapers } from '../state/papers';
import type { ResearchPaper } from '../types';

interface AssistantProps {
  open: boolean;
  onClose: () => void;
  onOpenPaper: (paper: ResearchPaper) => void;
}

const SUGGESTIONS = ['What are the big themes this week?', 'Which papers are about AI agents?', 'Find something new in robotics', 'Explain diffusion models simply'];

/** Tea: the research assistant. Answers from this week's ranked papers, with citations. */
export function Assistant({ open, onClose, onOpenPaper }: AssistantProps) {
  const { live } = usePapers();

  return (
    <Dialog open={open} onClose={onClose} variant="sheet" label="Ask Tea, the research assistant">
      <div className="flex h-full flex-col">
        <header className="flex items-center gap-3 border-b border-line px-5 py-4">
          <span className="grid size-9 place-items-center rounded-full bg-accent-soft text-accent-text">
            <Sparkles className="size-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-xl leading-tight font-medium">Ask Tea</h2>
            <p className="text-[13px] text-muted">{live.length ? `Grounded in ${live.length} papers from this week` : 'Your research assistant'}</p>
          </div>
          <button onClick={onClose} className="icon-btn -mr-2" aria-label="Close assistant">
            <X className="size-5" />
          </button>
        </header>

        {/* Mounted only while open, so each visit starts a fresh conversation. */}
        {open && (
          <Chat
            variant="panel"
            intro="Ask about this week’s research. I search the papers in your feed, answer from what I find, and cite each one so you can open it."
            suggestions={SUGGESTIONS}
            placeholder="Ask about this week’s research"
            onOpenPaper={onOpenPaper}
          />
        )}
      </div>
    </Dialog>
  );
}

/** Floating launcher, bottom right. Sits above the tab bar on phones. */
export function AssistantLauncher({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      aria-label="Ask Tea, the AI research assistant"
      className="fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 flex size-12 items-center justify-center gap-2 rounded-full bg-accent text-sm font-medium text-accent-ink shadow-[0_8px_24px_-8px_rgb(29_28_25/0.45)] transition hover:-translate-y-0.5 hover:bg-accent-hover active:translate-y-0 md:right-6 md:bottom-6 md:w-auto md:pr-5 md:pl-4"
    >
      <Sparkles className="size-[18px]" />
      <span className="hidden md:inline">Ask Tea</span>
    </button>
  );
}
