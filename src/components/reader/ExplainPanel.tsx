import { useState } from 'react';
import { BookmarkPlus, Check, Copy, Highlighter, Layers, Loader2, RotateCw, Sparkles, Trash2, X } from 'lucide-react';
import { Tex } from './Tex';
import { LANGUAGES } from '../../lib/meta';
import type { ClarifyKind, ReadingLevel } from '../../lib/api';
import type { Highlight, SupportedLanguage } from '../../types';

export interface Explanation {
  id: string;
  kind: ClarifyKind;
  passage: string;
  /** Shown instead of the passage text (an equation is shown typeset). */
  tex?: string;
  blockId?: string;
  section: string;
  context: string;
  lang: SupportedLanguage;
  level: ReadingLevel;
  text: string;
  status: 'loading' | 'streaming' | 'done' | 'error';
  error?: string;
  carded?: boolean;
}

export const KIND_LABEL: Record<ClarifyKind, string> = {
  passage: 'Explained',
  why: 'Why it matters',
  term: 'Term',
  equation: 'Equation',
  figure: 'Figure',
  section: 'Section',
};

const LEVELS: { id: ReadingLevel; label: string }[] = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'student', label: 'Student' },
  { id: 'expert', label: 'Expert' },
];

interface PanelProps {
  tab: 'explain' | 'notes';
  onTab: (t: 'explain' | 'notes') => void;
  items: Explanation[];
  highlights: Highlight[];
  onRerun: (id: string, change: Partial<Pick<Explanation, 'lang' | 'level'>>) => void;
  onDismiss: (id: string) => void;
  onSaveNote: (item: Explanation) => void;
  onCard: (item: Explanation) => void;
  onJump: (blockId: string) => void;
  onRemoveHighlight: (id: string) => void;
  onQuickStart: (what: 'abstract' | 'abstract-hi' | 'abstract-mr') => void;
  onClose?: () => void;
}

const seg = (active: boolean) => `rounded px-2 py-1 text-xs transition ${active ? 'bg-surface font-medium text-ink shadow-sm' : 'text-muted hover:text-ink'}`;

export function ExplainPanel(p: PanelProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <div role="tablist" aria-label="Reader panel" className="flex rounded-lg bg-sunken p-0.5">
          {(
            [
              ['explain', 'Explanations', p.items.length],
              ['notes', 'Notes', p.highlights.length],
            ] as const
          ).map(([id, label, count]) => (
            <button key={id} role="tab" aria-selected={p.tab === id} onClick={() => p.onTab(id)} className={`rounded-md px-3 py-1.5 text-sm transition ${p.tab === id ? 'bg-surface font-medium shadow-sm' : 'text-muted hover:text-ink'}`}>
              {label}
              {count > 0 && <span className="ml-1.5 text-xs text-faint tabular-nums">{count}</span>}
            </button>
          ))}
        </div>
        {p.onClose && (
          <button onClick={p.onClose} className="icon-btn -mr-1" aria-label="Close panel">
            <X className="size-5" />
          </button>
        )}
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
        {p.tab === 'explain' ? (
          p.items.length === 0 ? (
            <EmptyExplain onQuickStart={p.onQuickStart} />
          ) : (
            <ol className="space-y-4">
              {p.items.map((item) => (
                <ExplanationCard key={item.id} item={item} {...p} />
              ))}
            </ol>
          )
        ) : p.highlights.length === 0 ? (
          <div className="px-2 py-10 text-center">
            <Highlighter className="mx-auto size-6 text-faint" />
            <p className="mt-3 font-medium">No notes yet</p>
            <p className="mt-1 text-sm text-muted">Select a passage and choose Highlight, or save an explanation, to keep it here.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {p.highlights.map((h) => (
              <li key={h.id} className="group rounded-lg border border-line bg-surface p-3">
                <button onClick={() => p.onJump(h.blockId)} className="block w-full text-left">
                  {h.section && <span className="text-xs text-faint">{h.section}</span>}
                  <span className="mt-0.5 line-clamp-4 block border-l-2 border-accent pl-2.5 font-serif text-[15px] leading-snug">{h.text}</span>
                </button>
                {h.note && <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted">{h.note}</p>}
                <div className="mt-2 flex justify-end">
                  <button onClick={() => p.onRemoveHighlight(h.id)} className="btn btn-quiet h-7 px-2 text-xs" aria-label="Remove note">
                    <Trash2 className="size-3.5" /> Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function EmptyExplain({ onQuickStart }: { onQuickStart: PanelProps['onQuickStart'] }) {
  return (
    <div className="px-1 py-4">
      <Sparkles className="size-5 text-accent-text" />
      <h3 className="mt-3 font-serif text-xl font-medium">Stuck on something?</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Select any sentence in the paper to explain it, read it in <span lang="hi">हिन्दी</span> or <span lang="mr">मराठी</span>, highlight it, or turn it into a
        flashcard. Underlined terms, equations, figures and section titles have their own explain buttons.
      </p>
      <p className="mt-6 text-xs text-faint">Or start here</p>
      <div className="mt-2 flex flex-col gap-2">
        <button onClick={() => onQuickStart('abstract')} className="btn btn-secondary justify-start">
          <Sparkles className="size-4" /> Explain the abstract simply
        </button>
        <button onClick={() => onQuickStart('abstract-hi')} className="btn btn-secondary justify-start">
          <Sparkles className="size-4" /> Abstract in <span lang="hi">हिन्दी</span>
        </button>
        <button onClick={() => onQuickStart('abstract-mr')} className="btn btn-secondary justify-start">
          <Sparkles className="size-4" /> Abstract in <span lang="mr">मराठी</span>
        </button>
      </div>
    </div>
  );
}

function ExplanationCard({ item, onRerun, onDismiss, onSaveNote, onCard, onJump }: { item: Explanation } & PanelProps) {
  const [copied, setCopied] = useState(false);
  const busy = item.status === 'loading' || item.status === 'streaming';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <li className="animate-toast-in rounded-xl border border-line bg-surface">
      <div className="flex items-start gap-2 px-4 pt-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-faint">
            <span className="text-accent-text">{KIND_LABEL[item.kind]}</span>
            {item.section && <span> in {item.section}</span>}
          </p>
          <button
            onClick={() => item.blockId && onJump(item.blockId)}
            disabled={!item.blockId}
            className="mt-1.5 block w-full border-l-2 border-line-strong pl-2.5 text-left text-[13px] leading-snug text-muted enabled:hover:text-ink"
          >
            {item.tex ? <Tex tex={item.tex} /> : <span className="line-clamp-3">{item.kind === 'section' ? `The whole section, ${item.passage.length.toLocaleString()} characters` : item.passage}</span>}
          </button>
        </div>
        <button onClick={() => onDismiss(item.id)} className="icon-btn -mt-1 -mr-2 size-8" aria-label="Dismiss explanation">
          <X className="size-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 px-4">
        <div role="radiogroup" aria-label="Language" className="flex rounded-md bg-sunken p-0.5">
          {LANGUAGES.map((l) => (
            <button key={l.id} role="radio" aria-checked={item.lang === l.id} lang={l.id} disabled={busy} onClick={() => item.lang !== l.id && onRerun(item.id, { lang: l.id })} className={seg(item.lang === l.id)}>
              {l.native}
            </button>
          ))}
        </div>
        <div role="radiogroup" aria-label="Reading level" className="flex rounded-md bg-sunken p-0.5">
          {LEVELS.map((l) => (
            <button key={l.id} role="radio" aria-checked={item.level === l.id} disabled={busy} onClick={() => item.level !== l.id && onRerun(item.id, { level: l.id })} className={seg(item.level === l.id)}>
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-3" aria-live="polite">
        {item.status === 'loading' ? (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Loader2 className="size-4 animate-spin" /> Reading the section
          </p>
        ) : item.status === 'error' ? (
          <div className="text-sm">
            <p className="text-danger">{item.error}</p>
            <button onClick={() => onRerun(item.id, {})} className="btn btn-quiet mt-1 -ml-2 h-8 text-sm">
              <RotateCw className="size-3.5" /> Try again
            </button>
          </div>
        ) : (
          <p lang={item.lang} className="text-[15px] leading-relaxed whitespace-pre-line">
            {item.text}
            {item.status === 'streaming' && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-accent align-middle" />}
          </p>
        )}
      </div>

      {item.status === 'done' && (
        <div className="flex flex-wrap gap-0.5 border-t border-line px-1.5 py-1.5">
          <button onClick={copy} className="btn btn-quiet h-8 px-2 text-[13px]">
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? 'Copied' : 'Copy'}
          </button>
          {item.kind !== 'section' && (
            <button onClick={() => onSaveNote(item)} className="btn btn-quiet h-8 px-2 text-[13px]">
              <BookmarkPlus className="size-3.5" /> Save note
            </button>
          )}
          <button onClick={() => onCard(item)} disabled={item.carded} className="btn btn-quiet h-8 px-2 text-[13px]">
            {item.carded ? <Check className="size-3.5" /> : <Layers className="size-3.5" />} {item.carded ? 'Card added' : 'Make flashcard'}
          </button>
        </div>
      )}
    </li>
  );
}
