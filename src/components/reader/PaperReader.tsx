import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, ExternalLink, Highlighter, Languages, Layers, ListTree, Loader2, Minus, PanelRight, Plus, Sparkles, X } from 'lucide-react';
import { Article, type BlockAction } from './Article';
import { ExplainPanel, type Explanation } from './ExplainPanel';
import { blockText, contextFor, parsePaper, plainText, sectionText, type ParsedPaper } from './parse';
import { Popover } from '../ui/Popover';
import { useStore } from '../../state/store';
import { useToast } from '../../state/toast';
import { ApiError, fetchPaperHtml, makeCard, streamClarify, type ClarifyKind } from '../../lib/api';
import type { Highlight, ResearchPaper } from '../../types';

interface PaperReaderProps {
  paper: ResearchPaper;
  onClose: () => void;
}

type Load = { status: 'loading' } | { status: 'ready'; doc: ParsedPaper } | { status: 'missing' } | { status: 'error'; message: string };

/** Parsed papers are kept for the session, so reopening one is instant. */
const parsedCache = new Map<string, ParsedPaper>();

let nextId = 1;

interface Toolbar {
  text: string;
  blockId: string;
  x: number;
  top: number;
  bottom: number;
}

/** The selected text, with typeset formulas turned back into their LaTeX source. */
function selectionText(range: Range): string {
  const frag = range.cloneContents();
  frag.querySelectorAll('[data-tex]').forEach((el) => el.replaceWith(`$${el.getAttribute('data-tex')}$`));
  frag.querySelectorAll('.katex').forEach((el) => el.remove());
  return (frag.textContent ?? '').replace(/\s+/g, ' ').trim();
}

export default function PaperReader({ paper, onClose }: PaperReaderProps) {
  const store = useStore();
  const toast = useToast();
  const arxivId = paper.arxivId!;
  const [load, setLoad] = useState<Load>(() => (parsedCache.has(arxivId) ? { status: 'ready', doc: parsedCache.get(arxivId)! } : { status: 'loading' }));
  const [items, setItems] = useState<Explanation[]>([]);
  const [tab, setTab] = useState<'explain' | 'notes'>('explain');
  const [panelOpen, setPanelOpen] = useState(false);
  const [toolbar, setToolbar] = useState<Toolbar | null>(null);
  const [active, setActive] = useState<string>('');
  const [progress, setProgress] = useState(0);
  const [resumeId, setResumeId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const controllers = useRef(new Map<string, AbortController>());
  const posRef = useRef<string | null>(null);
  const coarse = useMemo(() => matchMedia('(pointer: coarse)').matches, []);

  /* ---------- Load ---------- */

  useEffect(() => {
    if (load.status === 'ready') return;
    const ctrl = new AbortController();
    fetchPaperHtml(arxivId, ctrl.signal)
      .then(({ html, base }) => {
        const doc = parsePaper(html, base, paper.abstract);
        if (doc.blocks.length < 3) return setLoad({ status: 'missing' });
        parsedCache.set(arxivId, doc);
        setLoad({ status: 'ready', doc });
      })
      .catch((e) => {
        if (ctrl.signal.aborted) return;
        if (e instanceof ApiError && e.status === 404) setLoad({ status: 'missing' });
        else setLoad({ status: 'error', message: e instanceof Error ? e.message : 'The paper could not be loaded' });
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arxivId]);

  const doc = load.status === 'ready' ? load.doc : null;

  // Offer to resume, once the paper is laid out.
  useEffect(() => {
    if (!doc) return;
    const saved = store.state.readerPos[paper.id];
    const idx = saved ? doc.blocks.findIndex((b) => b.id === saved) : -1;
    if (idx > 4) setResumeId(saved!);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  // Save the reading position when the reader closes or the tab is hidden.
  const { setReaderPos } = store;
  useEffect(() => {
    const save = () => posRef.current && setReaderPos(paper.id, posRef.current);
    const onHide = () => document.visibilityState === 'hidden' && save();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      save();
    };
  }, [paper.id, setReaderPos]);

  useEffect(() => () => controllers.current.forEach((c) => c.abort()), []);

  /* ---------- Derived ---------- */

  const highlights = store.state.highlights[paper.id] ?? [];
  const byBlock = useMemo(() => {
    const m = new Map<string, Highlight[]>();
    for (const h of highlights) m.set(h.blockId, [...(m.get(h.blockId) ?? []), h]);
    return m;
  }, [highlights]);

  // Key terms from the paper's tags, underlined at their first use in the paper.
  const terms = useMemo(() => {
    const m = new Map<string, string[]>();
    if (!doc) return m;
    const list = [...new Set(paper.tags.map((t) => t.trim()).filter((t) => t.length >= 3 && t.length <= 40))].slice(0, 14);
    for (const term of list) {
      const re = new RegExp(`(?<![\\w-])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`, 'i');
      const hit = doc.blocks.find((b) => (b.kind === 'para' || b.kind === 'list') && re.test(blockText(b)));
      if (hit) m.set(hit.id, [...(m.get(hit.id) ?? []), term]);
    }
    return m;
  }, [doc, paper.tags]);

  /* ---------- Explanations ---------- */

  const patch = (id: string, change: (e: Explanation) => Explanation) => setItems((all) => all.map((e) => (e.id === id ? change(e) : e)));

  const run = useCallback(
    async (item: Explanation) => {
      controllers.current.get(item.id)?.abort();
      const ctrl = new AbortController();
      controllers.current.set(item.id, ctrl);
      try {
        await streamClarify(
          { kind: item.kind, lang: item.lang, level: item.level, title: paper.title, section: item.section, passage: item.tex ?? item.passage, context: item.context },
          (delta) => patch(item.id, (e) => ({ ...e, status: 'streaming', text: e.text + delta })),
          ctrl.signal,
        );
        patch(item.id, (e) => ({ ...e, status: e.text ? 'done' : 'error', error: e.text ? undefined : 'The AI returned an empty answer. Try again.' }));
      } catch (e) {
        if (ctrl.signal.aborted) return;
        const message =
          e instanceof ApiError && e.status === 503
            ? 'AI explanations are not switched on for this site yet. They need the Gemini key on the server.'
            : e instanceof Error
              ? e.message
              : 'The AI could not explain this just now.';
        patch(item.id, (x) => ({ ...x, status: 'error', error: message }));
      }
    },
    [paper.title],
  );

  const explain = useCallback(
    (kind: ClarifyKind, passage: string, opts: { blockId?: string; sectionId?: string; tex?: string; lang?: Explanation['lang'] } = {}) => {
      if (!doc) return;
      const ctx = opts.blockId ? contextFor(doc, opts.blockId) : { section: '', context: '' };
      const head = opts.sectionId ? doc.sections.find((s) => s.id === opts.sectionId) : null;
      const item: Explanation = {
        id: `x${nextId++}`,
        kind,
        passage,
        tex: opts.tex,
        blockId: opts.blockId ?? opts.sectionId,
        section: head?.title ?? ctx.section,
        context: kind === 'section' ? '' : ctx.context,
        lang: opts.lang ?? store.state.preferredLanguage,
        level: 'student',
        text: '',
        status: 'loading',
      };
      setItems((all) => [item, ...all].slice(0, 20));
      setTab('explain');
      setPanelOpen(true);
      store.recordQuestion();
      if (item.lang !== 'en') store.recordLanguage(item.lang);
      run(item);
    },
    [doc, run, store],
  );

  const rerun = (id: string, change: Partial<Pick<Explanation, 'lang' | 'level'>>) => {
    const item = items.find((e) => e.id === id);
    if (!item) return;
    const next = { ...item, ...change, text: '', status: 'loading' as const, error: undefined, carded: false };
    patch(id, () => next);
    if (next.lang !== 'en') store.recordLanguage(next.lang);
    run(next);
  };

  const dismiss = (id: string) => {
    controllers.current.get(id)?.abort();
    setItems((all) => all.filter((e) => e.id !== id));
  };

  const onAction = useCallback(
    (a: BlockAction) => {
      if (!doc) return;
      if (a.kind === 'section') {
        const text = sectionText(doc, a.sectionId);
        if (!text) return toast('This section has no text to explain');
        explain('section', text, { sectionId: a.sectionId });
      } else if (a.block.kind === 'equation') {
        explain('equation', a.block.tex, { blockId: a.block.id, tex: a.block.tex });
      } else if (a.block.kind === 'figure') {
        explain('figure', `${a.block.label}: ${plainText(a.block.caption)}`, { blockId: a.block.id });
      }
    },
    [doc, explain, toast],
  );

  const onTerm = useCallback((term: string, blockId: string) => explain('term', term, { blockId }), [explain]);

  const quickStart = (what: 'abstract' | 'abstract-hi' | 'abstract-mr') => {
    if (!doc) return;
    const first = doc.sections[0];
    const lang = what === 'abstract-hi' ? 'hi' : what === 'abstract-mr' ? 'mr' : 'en';
    const text = first ? sectionText(doc, first.id) : paper.abstract;
    explain('section', text || paper.abstract, { sectionId: first?.id, lang });
  };

  const saveNote = (item: Explanation) => {
    if (!item.blockId) return;
    store.addHighlight(paper.id, { blockId: item.blockId, section: item.section, text: item.tex ? `$${item.tex}$` : item.passage, note: item.text });
  };

  const card = async (item: Explanation) => {
    try {
      const c = await makeCard({ lang: item.lang, level: item.level, title: paper.title, section: item.section, passage: item.tex ?? item.passage, context: item.context });
      store.addCustomCard(paper.id, c);
      patch(item.id, (e) => ({ ...e, carded: true }));
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not make a flashcard');
    }
  };

  /* ---------- Selection toolbar ---------- */

  useEffect(() => {
    let timer = 0;
    const check = () => {
      const sel = document.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return setToolbar(null);
      const range = sel.getRangeAt(0);
      if (!articleRef.current?.contains(range.commonAncestorContainer)) return setToolbar(null);
      const text = selectionText(range).slice(0, 1500);
      if (text.length < 2) return setToolbar(null);
      const start = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement;
      const blockId = start?.closest('[data-block]')?.getAttribute('data-block');
      if (!blockId) return setToolbar(null);
      const rect = range.getBoundingClientRect();
      setToolbar({ text, blockId, x: rect.left + rect.width / 2, top: rect.top, bottom: rect.bottom });
    };
    const onChange = () => {
      clearTimeout(timer);
      const sel = document.getSelection();
      if (!sel || sel.isCollapsed) return setToolbar(null);
      timer = window.setTimeout(check, coarse ? 450 : 180);
    };
    document.addEventListener('selectionchange', onChange);
    return () => {
      document.removeEventListener('selectionchange', onChange);
      clearTimeout(timer);
    };
  }, [coarse, doc]);

  const act = (what: 'passage' | 'hi' | 'mr' | 'why' | 'term' | 'highlight' | 'card') => {
    if (!toolbar || !doc) return;
    const { text, blockId } = toolbar;
    document.getSelection()?.removeAllRanges();
    setToolbar(null);
    if (what === 'highlight') {
      store.addHighlight(paper.id, { blockId, section: contextFor(doc, blockId).section, text });
      return;
    }
    if (what === 'card') {
      const { section, context } = contextFor(doc, blockId);
      toast('Making a flashcard');
      makeCard({ lang: store.state.preferredLanguage, level: 'student', title: paper.title, section, passage: text, context })
        .then((c) => store.addCustomCard(paper.id, c))
        .catch((e) => toast(e instanceof Error ? e.message : 'Could not make a flashcard'));
      return;
    }
    if (what === 'hi' || what === 'mr') return explain('passage', text, { blockId, lang: what });
    explain(what, text, { blockId });
  };

  /* ---------- Scroll: progress, active section, position ---------- */

  useEffect(() => {
    const root = scrollRef.current;
    if (!root || !doc) return;
    const headings = [...root.querySelectorAll('[data-heading]')];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { root, rootMargin: '0px 0px -75% 0px' },
    );
    headings.forEach((h) => io.observe(h));

    let frame = 0;
    const onScroll = () => {
      setToolbar(null);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = root.scrollHeight - root.clientHeight;
        setProgress(max > 0 ? Math.min(1, root.scrollTop / max) : 0);
        const top = root.getBoundingClientRect().top + 80;
        const blocks = root.querySelectorAll<HTMLElement>('[data-block]');
        for (const b of blocks) {
          if (b.getBoundingClientRect().bottom > top) {
            posRef.current = b.dataset.block ?? null;
            break;
          }
        }
      });
    };
    root.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      root.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [doc]);

  const jump = useCallback((blockId: string) => {
    const el = scrollRef.current?.querySelector<HTMLElement>(`[data-block="${blockId}"]`);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.animate([{ backgroundColor: 'color-mix(in oklab, var(--accent) 18%, transparent)' }, { backgroundColor: 'transparent' }], { duration: 1600, easing: 'ease-out' });
    if (coarse) setPanelOpen(false);
  }, [coarse]);

  const scale = store.state.readerScale;
  const words = toolbar ? toolbar.text.split(/\s+/).length : 0;

  /* ---------- Render ---------- */

  const toc = doc && (
    <nav aria-label="Contents" className="text-sm">
      <p className="mb-2 px-2 text-xs text-faint">Contents</p>
      <ul className="space-y-0.5">
        {doc.sections
          .filter((s) => s.level <= 3)
          .map((s) => (
            <li key={s.id}>
              <button
                onClick={() => jump(s.id)}
                className={`flex w-full gap-2 rounded-md px-2 py-1.5 text-left leading-snug transition ${s.level === 3 ? 'pl-6 text-[13px]' : ''} ${
                  active === s.id ? 'bg-sunken font-medium text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {s.number && <span className="text-faint tabular-nums">{s.number}</span>}
                <span className="line-clamp-2">{s.title}</span>
              </button>
            </li>
          ))}
      </ul>
    </nav>
  );

  const renderPanel = (onPanelClose?: () => void) => (
    <ExplainPanel
      onClose={onPanelClose}
      tab={tab}
      onTab={setTab}
      items={items}
      highlights={highlights}
      onRerun={rerun}
      onDismiss={dismiss}
      onSaveNote={saveNote}
      onCard={card}
      onJump={jump}
      onRemoveHighlight={(id) => store.removeHighlight(paper.id, id)}
      onQuickStart={quickStart}
    />
  );

  return (
    <div className="flex h-full flex-col bg-paper">
      <header className="relative flex h-14 shrink-0 items-center gap-2 border-b border-line bg-surface px-2 sm:px-4">
        <button onClick={onClose} className="btn btn-quiet h-9 px-2.5" aria-label="Back to the paper summary">
          <ArrowLeft className="size-4" /> <span className="hidden sm:inline">Back</span>
        </button>
        <p className="min-w-0 flex-1 truncate font-serif text-[17px] font-medium">{paper.title}</p>

        {doc && (
          <div className="xl:hidden">
            <Popover
              trigger={({ popoverTarget, ref }) => (
                <button ref={ref} popoverTarget={popoverTarget} className="icon-btn" aria-label="Contents" title="Contents">
                  <ListTree className="size-[18px]" />
                </button>
              )}
              className="max-h-[70dvh] w-72 overflow-y-auto"
            >
              {(close) => <div onClick={close}>{toc}</div>}
            </Popover>
          </div>
        )}
        <div className="hidden items-center sm:flex" role="group" aria-label="Text size">
          <button onClick={() => store.setReaderScale(scale - 0.05)} disabled={scale <= 0.85} className="icon-btn disabled:opacity-40" aria-label="Smaller text">
            <Minus className="size-4" />
          </button>
          <span className="w-9 text-center text-xs text-muted tabular-nums">{Math.round(scale * 100)}%</span>
          <button onClick={() => store.setReaderScale(scale + 0.05)} disabled={scale >= 1.3} className="icon-btn disabled:opacity-40" aria-label="Larger text">
            <Plus className="size-4" />
          </button>
        </div>
        <a href={`https://arxiv.org/pdf/${arxivId}`} target="_blank" rel="noreferrer" className="btn btn-quiet hidden h-9 px-2.5 md:inline-flex" title="The original PDF on arXiv">
          PDF <ExternalLink className="size-3.5" />
        </a>
        <button
          onClick={() => setPanelOpen((o) => !o)}
          className={`icon-btn relative lg:hidden ${panelOpen ? 'bg-sunken text-ink' : ''}`}
          aria-label="Explanations and notes"
          aria-expanded={panelOpen}
        >
          <PanelRight className="size-[18px]" />
          {items.length + highlights.length > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-accent" />}
        </button>
        <div className="absolute inset-x-0 -bottom-px h-0.5 bg-transparent" aria-hidden>
          <div className="h-full bg-accent transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        {doc && <aside className="scroll-thin hidden w-64 shrink-0 overflow-y-auto border-r border-line px-3 py-6 xl:block">{toc}</aside>}

        <div ref={scrollRef} className="scroll-thin relative min-w-0 flex-1 overflow-y-auto overscroll-contain">
          {load.status === 'loading' && (
            <div className="mx-auto max-w-[42rem] space-y-4 px-6 py-12" aria-label="Loading the paper">
              <p className="flex items-center gap-2 text-sm text-muted">
                <Loader2 className="size-4 animate-spin" /> Fetching the paper from arXiv and laying it out
              </p>
              {Array.from({ length: 9 }, (_, i) => (
                <div key={i} className="h-4 animate-pulse rounded bg-sunken" style={{ width: `${70 + ((i * 37) % 30)}%` }} />
              ))}
            </div>
          )}

          {(load.status === 'missing' || load.status === 'error') && (
            <Fallback paper={paper} arxivId={arxivId} message={load.status === 'error' ? load.message : undefined} />
          )}

          {doc && (
            <article
              ref={articleRef}
              className="mx-auto max-w-[42rem] px-6 pt-10 pb-32 font-serif leading-[1.75] sm:px-8"
              style={{ fontSize: `${(1.1 * scale).toFixed(3)}rem` }}
            >
              {resumeId && (
                <div className="sticky top-3 z-10 mb-6 flex items-center justify-between gap-3 rounded-lg border border-line bg-surface/95 py-2 pr-1.5 pl-4 font-sans text-sm shadow-sm backdrop-blur">
                  <span>Continue where you left off?</span>
                  <span className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        jump(resumeId);
                        setResumeId(null);
                      }}
                      className="btn btn-primary h-8 px-3"
                    >
                      Continue
                    </button>
                    <button onClick={() => setResumeId(null)} className="icon-btn size-8" aria-label="Start from the top">
                      <X className="size-4" />
                    </button>
                  </span>
                </div>
              )}
              <h1 className="text-balance text-[1.9em] leading-tight font-medium">{paper.title}</h1>
              <p className="mt-3 font-sans text-[0.72em] leading-relaxed text-muted">
                {paper.authors.slice(0, 8).join(', ')}
                {paper.authors.length > 8 && ` and ${paper.authors.length - 8} more`}
              </p>
              <p className="mt-6 flex items-start gap-2 rounded-lg bg-sunken px-4 py-3 font-sans text-[0.72em] leading-relaxed text-muted">
                <Sparkles className="mt-0.5 size-4 shrink-0 text-accent-text" />
                <span>
                  Select any text to explain, translate, highlight or make a flashcard. The paper is shown as its authors published it on arXiv.
                </span>
              </p>
              <Article paper={doc} highlights={byBlock} terms={terms} onTerm={onTerm} onAction={onAction} />
            </article>
          )}
        </div>

        {doc && <aside className="hidden w-[24rem] shrink-0 border-l border-line bg-surface lg:block">{renderPanel()}</aside>}

        {doc && panelOpen && (
          <div className="absolute inset-0 z-20 flex flex-col justify-end bg-ink/30 lg:hidden" onClick={(e) => e.target === e.currentTarget && setPanelOpen(false)}>
            <div className="h-[72%] animate-toast-in overflow-hidden rounded-t-2xl border-t border-line bg-surface shadow-2xl">
              {renderPanel(() => setPanelOpen(false))}
            </div>
          </div>
        )}
      </div>

      {toolbar && (
        <div
          role="toolbar"
          aria-label="Selected text"
          onMouseDown={(e) => e.preventDefault()}
          className={`fixed z-50 flex animate-toast-in items-center gap-0.5 rounded-xl border border-line bg-ink p-1 font-sans text-paper shadow-xl ${
            coarse ? 'bottom-4 left-1/2 w-[calc(100vw-1.5rem)] max-w-md -translate-x-1/2 flex-wrap justify-center' : 'max-w-[calc(100vw-1rem)] -translate-x-1/2'
          }`}
          style={coarse ? undefined : { left: Math.min(Math.max(toolbar.x, 220), window.innerWidth - 220), top: Math.min(Math.max(toolbar.top > 72 ? toolbar.top - 50 : toolbar.bottom + 10, 8), window.innerHeight - 56) }}
        >
          <ToolButton onClick={() => act('passage')} icon={<Sparkles className="size-4" />} label="Explain" />
          <ToolButton onClick={() => act('hi')} icon={<Languages className="size-4" />} label={<span lang="hi">हिन्दी</span>} />
          <ToolButton onClick={() => act('mr')} label={<span lang="mr">मराठी</span>} />
          {words <= 4 ? (
            <ToolButton onClick={() => act('term')} icon={<BookOpen className="size-4" />} label="Define" />
          ) : (
            <ToolButton onClick={() => act('why')} label="Why it matters" />
          )}
          {!coarse && <span className="mx-0.5 h-5 w-px bg-paper/20" aria-hidden />}
          <ToolButton onClick={() => act('highlight')} icon={<Highlighter className="size-4" />} label="Highlight" />
          <ToolButton onClick={() => act('card')} icon={<Layers className="size-4" />} label="Card" />
        </div>
      )}
    </div>
  );
}

function ToolButton({ onClick, icon, label }: { onClick: () => void; icon?: React.ReactNode; label: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-sm whitespace-nowrap transition hover:bg-paper/15">
      {icon}
      {label}
    </button>
  );
}

/** When arXiv has no HTML version, the original PDF is still readable here. */
function Fallback({ paper, arxivId, message }: { paper: ResearchPaper; arxivId: string; message?: string }) {
  const pdf = `https://arxiv.org/pdf/${arxivId}`;
  const canEmbed = useMemo(() => window.innerWidth >= 768 && !matchMedia('(pointer: coarse)').matches, []);
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line bg-sunken/60 px-6 py-3 font-sans text-sm text-muted">
        {message
          ? `The interactive reader couldn't load this paper (${message}). Here is the original PDF.`
          : 'arXiv has no web version of this paper yet, so the interactive reader isn’t available. Here is the original PDF.'}
      </div>
      {canEmbed ? (
        <iframe src={pdf} title={`${paper.title} (PDF)`} referrerPolicy="no-referrer" className="min-h-0 w-full flex-1 border-0" />
      ) : (
        <div className="grid flex-1 place-items-center p-6">
          <a href={pdf} target="_blank" rel="noreferrer" className="btn btn-primary h-11 px-5">
            Open the PDF <ExternalLink className="size-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
