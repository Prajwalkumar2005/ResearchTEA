import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowUp, ChevronRight, Square } from 'lucide-react';
import { useStore } from '../state/store';
import { usePapers } from '../state/papers';
import { answerFromPaper } from '../lib/ask';
import { streamChat, type ChatRetrieval, type ChatSource } from '../lib/api';
import type { ResearchPaper } from '../types';

interface Msg {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  retrieval?: ChatRetrieval;
  state: 'retrieving' | 'streaming' | 'done' | 'error';
  /** Answered from local notes because the AI could not be reached. */
  offline?: boolean;
}

interface ChatProps {
  /** Set to ask about one paper. Leave out to ask across this week's papers. */
  paper?: ResearchPaper;
  intro: string;
  suggestions: string[];
  placeholder: string;
  /** panel: fills its container with the composer pinned at the bottom. inline: flows with the page. */
  variant?: 'panel' | 'inline';
  onOpenPaper?: (paper: ResearchPaper) => void;
}

let nextId = 1;

export function Chat({ paper, intro, suggestions, placeholder, variant = 'inline', onOpenPaper }: ChatProps) {
  const { recordQuestion } = useStore();
  const { getPaper } = usePapers();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [query, setQuery] = useState('');
  const abort = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const busy = messages.some((m) => m.state === 'retrieving' || m.state === 'streaming');

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  const patch = (id: number, change: (m: Msg) => Msg) => setMessages((all) => all.map((m) => (m.id === id ? change(m) : m)));

  const ask = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    const answerId = nextId++;
    const history = messages.filter((m) => m.state === 'done' && m.text).map((m) => ({ role: m.role, text: m.text }));
    setMessages((all) => [...all, { id: nextId++, role: 'user', text, state: 'done' }, { id: answerId, role: 'assistant', text: '', state: 'retrieving' }]);
    setQuery('');
    recordQuestion();

    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      await streamChat(
        {
          messages: [...history, { role: 'user', text }],
          paper: paper && {
            id: paper.id,
            title: paper.title,
            abstract: paper.abstract,
            arxivId: paper.arxivId,
            notes: paper.source === 'curated' ? [paper.summary.en, ...paper.keyTakeaways, paper.practicalImpact] : undefined,
          },
        },
        {
          onSources: (retrieval) => patch(answerId, (m) => ({ ...m, retrieval, state: 'streaming' })),
          onDelta: (delta) => patch(answerId, (m) => ({ ...m, text: m.text + delta, state: 'streaming' })),
        },
        ctrl.signal,
      );
      patch(answerId, (m) => ({ ...m, state: m.text ? 'done' : 'error', text: m.text || 'The AI returned an empty answer. Try rephrasing.' }));
    } catch (e) {
      if (ctrl.signal.aborted) return patch(answerId, (m) => ({ ...m, state: m.text ? 'done' : 'error', text: m.text || 'Stopped.' }));
      const reason = e instanceof Error ? e.message : 'The assistant is unavailable';
      patch(answerId, (m) => {
        if (m.text) return { ...m, state: 'done' }; // keep a partial answer
        if (paper) {
          // The AI is unreachable: fall back to an extractive answer from the notes we hold.
          const local = answerFromPaper(paper, text);
          return { ...m, text: local.text, offline: true, state: 'done' };
        }
        return { ...m, text: reason, state: 'error' };
      });
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    ask(query);
  };

  const openSource = (s: ChatSource) => {
    const p = s.paperId ? getPaper(s.paperId) : undefined;
    if (p && onOpenPaper) onOpenPaper(p);
  };

  const panel = variant === 'panel';

  return (
    <div className={panel ? 'flex min-h-0 flex-1 flex-col' : 'flex flex-col gap-6'}>
      <div className={panel ? 'scroll-thin min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5' : 'space-y-6'} aria-live="polite">
        <p className="text-[15px] leading-relaxed text-muted">{intro}</p>

        {messages.map((m) =>
          m.role === 'user' ? (
            <div key={m.id} className="flex justify-end">
              <p className="max-w-[85%] animate-toast-in rounded-2xl rounded-br-md bg-sunken px-4 py-2.5 text-[15px] whitespace-pre-wrap">{m.text}</p>
            </div>
          ) : (
            <div key={m.id} className="animate-toast-in">
              {m.state === 'retrieving' && <Working label={paper ? 'Searching the paper' : 'Searching this week’s papers'} />}
              {m.text && (
                <div className={`space-y-3 text-[15px] leading-relaxed ${m.state === 'error' ? 'text-danger' : ''}`}>
                  <Markdown text={m.text} sources={m.retrieval?.sources} onCite={onOpenPaper ? openSource : undefined} />
                </div>
              )}
              {m.state === 'streaming' && !m.text && <Working label="Writing the answer" />}
              {m.offline && <p className="mt-2 text-xs text-faint">The AI is unreachable, so this was pulled directly from the paper’s notes.</p>}
              {m.retrieval && m.state === 'done' && !m.offline && <Sources retrieval={m.retrieval} corpus={!paper} onOpen={onOpenPaper ? openSource : undefined} />}
            </div>
          ),
        )}
        <div ref={endRef} />
      </div>

      <div className={panel ? 'space-y-3 border-t border-line px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]' : 'space-y-4'}>
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button key={s} onClick={() => ask(s)} className="rounded-full border border-line px-3 py-1.5 text-left text-[13px] text-muted transition hover:border-line-strong hover:text-ink">
                {s}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={onSubmit} className="relative">
          <label className="sr-only" htmlFor={`chat-input-${variant}`}>
            {placeholder}
          </label>
          <input
            id={`chat-input-${variant}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            autoComplete="off"
            maxLength={1000}
            data-autofocus={panel || undefined}
            className="h-12 w-full rounded-xl border border-line-strong bg-surface pr-12 pl-4 text-[15px] placeholder:text-faint focus:border-accent focus:outline-none"
          />
          {busy ? (
            <button type="button" onClick={() => abort.current?.abort()} className="btn btn-secondary absolute top-1/2 right-1.5 size-9 -translate-y-1/2 p-0" aria-label="Stop answering">
              <Square className="size-3.5 fill-current" />
            </button>
          ) : (
            <button type="submit" disabled={!query.trim()} className="btn btn-primary absolute top-1/2 right-1.5 size-9 -translate-y-1/2 p-0" aria-label="Send question">
              <ArrowUp className="size-4" />
            </button>
          )}
        </form>
        <p className="text-xs text-faint">Answers are written by Gemini from the retrieved sources. Check the paper before you rely on a detail.</p>
      </div>
    </div>
  );
}

function Working({ label }: { label: string }) {
  return (
    <p className="flex items-center gap-2.5 text-sm text-muted">
      <span className="flex gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 animate-bounce rounded-full bg-faint" style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </span>
      {label}
    </p>
  );
}

function Sources({ retrieval, corpus, onOpen }: { retrieval: ChatRetrieval; corpus: boolean; onOpen?: (s: ChatSource) => void }) {
  const how = retrieval.retrieval === 'hybrid' ? 'meaning and keyword search' : 'keyword search';
  return (
    <details className="group mt-3 text-sm">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[13px] text-muted hover:text-ink">
        <ChevronRight className="size-3.5 transition group-open:rotate-90" />
        {retrieval.sources.length} sources, found by {how} over {retrieval.searched} {corpus ? 'papers' : 'passages'}
      </summary>
      <ol className="mt-3 space-y-3 border-l border-line pl-4">
        {retrieval.sources.map((s) => (
          <li key={s.n} className="text-[13px] leading-relaxed">
            <span className="mr-1.5 font-mono text-xs text-faint">[{s.n}]</span>
            {s.paperId && onOpen ? (
              <button onClick={() => onOpen(s)} className="text-left font-medium text-ink underline-offset-4 hover:underline">
                {s.label}
              </button>
            ) : (
              <span className="font-medium text-ink">{s.label}</span>
            )}
            <span className="mt-0.5 line-clamp-2 block text-muted">{s.snippet}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}

/* ---------- A small Markdown renderer: paragraphs, lists, bold, italics, code, citations ---------- */

const INLINE = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\$[^$\n]+\$|\*[^*\s][^*\n]*\*|\[\d+(?:\s*,\s*\d+)*\])/g;

function inline(text: string, sources: ChatSource[] | undefined, onCite: ((s: ChatSource) => void) | undefined): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (!part) return null;
    if (part.startsWith('**')) return <strong key={i} className="font-medium">{inline(part.slice(2, -2), sources, onCite)}</strong>;
    if (part.startsWith('`') || (part.startsWith('$') && part.endsWith('$') && part.length > 2))
      return <code key={i} className="rounded bg-sunken px-1 py-0.5 font-mono text-[0.85em]">{part.slice(1, -1)}</code>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    if (/^\[\d/.test(part)) {
      return (
        <Fragment key={i}>
          {part
            .slice(1, -1)
            .split(',')
            .map((n) => {
              const source = sources?.find((s) => s.n === +n);
              const cls = 'mx-0.5 inline-grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded bg-accent-soft px-1 align-[0.1em] font-mono text-[11px] text-accent-text';
              if (!source) return <span key={n} className={cls}>{n.trim()}</span>;
              return onCite && source.paperId ? (
                <button key={n} onClick={() => onCite(source)} title={source.label} className={`${cls} transition hover:bg-accent hover:text-accent-ink`}>
                  {source.n}
                </button>
              ) : (
                <span key={n} title={source.label} className={cls}>
                  {source.n}
                </span>
              );
            })}
        </Fragment>
      );
    }
    return part;
  });
}

function Markdown({ text, sources, onCite }: { text: string; sources?: ChatSource[]; onCite?: (s: ChatSource) => void }) {
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const Tag = list.ordered ? 'ol' : 'ul';
    blocks.push(
      <Tag key={blocks.length} className={`space-y-1.5 pl-5 ${list.ordered ? 'list-decimal' : 'list-disc'} marker:text-faint`}>
        {list.items.map((item, i) => (
          <li key={i}>{inline(item, sources, onCite)}</li>
        ))}
      </Tag>,
    );
    list = null;
  };

  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const bullet = /^([*\-•]|\d+[.)])\s+(.*)$/.exec(line);
    if (bullet) {
      const ordered = /^\d/.test(bullet[1]);
      if (!list || list.ordered !== ordered) {
        flush();
        list = { ordered, items: [] };
      }
      list.items.push(bullet[2]);
      continue;
    }
    flush();
    const heading = /^#{1,6}\s+(.*)$/.exec(line);
    blocks.push(
      heading ? (
        <p key={blocks.length} className="font-medium">
          {inline(heading[1], sources, onCite)}
        </p>
      ) : (
        <p key={blocks.length}>{inline(line, sources, onCite)}</p>
      ),
    );
  }
  flush();
  return <>{blocks}</>;
}
