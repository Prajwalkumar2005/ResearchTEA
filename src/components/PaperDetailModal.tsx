import { useEffect, useMemo, useState } from 'react';
import { Bookmark, BookOpen, Check, ChevronLeft, ChevronRight, Copy, ExternalLink, Share2, Sparkles, Square, Volume2, X } from 'lucide-react';
import { Dialog } from './ui/Dialog';
import { Flashcard, RatingBar } from './Flashcard';
import { PaperStat, PaperTags } from './PaperCard';
import { Chat } from './Chat';
import { SIGNAL_LABEL } from './PipelinePanel';
import { useStore } from '../state/store';
import { usePapers } from '../state/papers';
import { useToast } from '../state/toast';
import { useSpeech } from '../hooks/useSpeech';
import { useHotkeys } from '../hooks/useHotkeys';
import { cite, type CitationStyle } from '../lib/citation';
import { formatDate } from '../lib/date';
import { LANGUAGES, summaryIn } from '../lib/meta';
import { copyText, sharePaper } from '../lib/share';
import { isDue } from '../lib/srs';
import { cosine, decodeVec } from '../lib/vector';
import type { AISignals, PaperAI, ResearchPaper, ReviewRating, SupportedLanguage } from '../types';

interface PaperDetailModalProps {
  paper: ResearchPaper | null;
  onClose: () => void;
  onOpenPaper: (paper: ResearchPaper) => void;
}

export function PaperDetailModal({ paper, onClose, onOpenPaper }: PaperDetailModalProps) {
  // Keep the last paper rendered while the dialog animates closed.
  const [shown, setShown] = useState(paper);
  if (paper && paper !== shown) setShown(paper);

  return (
    <Dialog open={!!paper} onClose={onClose} label={shown?.title ?? 'Paper details'} className="h-[94dvh] sm:h-[min(88dvh,54rem)]">
      {shown && <PaperDetail key={shown.id} paper={shown} open={!!paper} onClose={onClose} onOpenPaper={onOpenPaper} />}
    </Dialog>
  );
}

type Tab = 'summary' | 'read' | 'takeaways' | 'flashcards' | 'ask' | 'cite';

function PaperDetail({ paper, open, onClose, onOpenPaper }: { paper: ResearchPaper; open: boolean; onClose: () => void; onOpenPaper: (p: ResearchPaper) => void }) {
  const store = useStore();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('summary');
  // Set to a URL when the reader asks to open the original source; they confirm before leaving.
  const [leaving, setLeaving] = useState<string | null>(null);
  const [allAuthors, setAllAuthors] = useState(false);
  const bookmarked = store.isBookmarked(paper.id);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'summary', label: 'Summary' },
    ...(paper.arxivId ? [{ id: 'read' as const, label: 'Read paper' }] : []),
    { id: 'takeaways', label: 'Takeaways' },
    { id: 'flashcards', label: `Flashcards (${paper.flashcards.length})` },
    { id: 'ask', label: 'Ask AI' },
    { id: 'cite', label: 'Cite' },
  ];

  const onShare = async () => {
    const r = await sharePaper(paper);
    if (r === 'copied') toast('Link copied');
    if (r === 'failed') toast('Could not copy the link');
  };

  return (
    <div className="flex h-full flex-col">
      {open && <title>{`${paper.title} | ResearchTea`}</title>}

      <header className="border-b border-line px-6 pt-6 sm:px-10 sm:pt-8">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line-strong sm:hidden" aria-hidden />
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <PaperTags paper={paper} />
            {/* Focused when the dialog opens, so screen readers announce the title and no control shows a focus ring. */}
            <h2 tabIndex={-1} data-autofocus className="mt-3 font-serif text-2xl leading-tight font-medium text-balance outline-none sm:text-[2rem]">
              {paper.title}
            </h2>
            <p className="mt-3 text-sm text-muted">
              {allAuthors || paper.authors.length <= 4 ? paper.authors.join(', ') : paper.authors.slice(0, 3).join(', ')}
              {!allAuthors && paper.authors.length > 4 && (
                <>
                  {' '}
                  <button onClick={() => setAllAuthors(true)} className="text-ink underline-offset-4 hover:underline">
                    +{paper.authors.length - 3} more
                  </button>
                </>
              )}
              <span className="block text-ink/80">{paper.primaryAffiliation}</span>
            </p>
          </div>
          <button onClick={onClose} className="icon-btn -mt-1 -mr-2 shrink-0" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted tabular-nums">
            <span>{paper.publishedIn}</span>
            <span>{formatDate(paper.date)}</span>
            <span>{paper.readingTimeMinutes} min read</span>
            <PaperStat paper={paper} />
          </p>
          <div className="flex items-center gap-2">
            <button onClick={() => store.toggleBookmark(paper.id)} aria-pressed={bookmarked} className={`btn h-9 ${bookmarked ? 'btn-primary' : 'btn-secondary'}`}>
              <Bookmark className={`size-4 ${bookmarked ? 'fill-current' : ''}`} />
              {bookmarked ? 'Saved' : 'Save'}
            </button>
            <button onClick={onShare} className="btn btn-secondary h-9" aria-label="Share">
              <Share2 className="size-4" />
              <span className="hidden sm:inline">Share</span>
            </button>
            {paper.arxivId && (
              <button onClick={() => setTab('read')} className="btn btn-secondary h-9 whitespace-nowrap" aria-label="Read paper">
                <BookOpen className="size-4" /> <span className="hidden sm:inline">Read paper</span>
              </button>
            )}
            <button onClick={() => setLeaving(paper.url)} className="btn btn-quiet h-9" title="Open the original source">
              Source <ExternalLink className="size-3.5" />
            </button>
          </div>
        </div>

        <div role="tablist" aria-label="Paper sections" className="no-scrollbar -mb-px mt-5 flex gap-6 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`border-b-2 pb-3 text-sm whitespace-nowrap transition focus-visible:outline-offset-[-2px] ${
                tab === t.id ? 'border-ink font-medium text-ink' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {tab === 'read' ? (
        <div role="tabpanel" id="panel-read" aria-labelledby="tab-read" className="min-h-0 flex-1">
          <ReadTab paper={paper} onAsk={() => setTab('ask')} onLeave={setLeaving} />
        </div>
      ) : (
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="scroll-thin flex-1 overflow-y-auto overscroll-contain px-6 py-8 sm:px-10">
          <div className="mx-auto max-w-2xl">
            {tab === 'summary' && <SummaryTab paper={paper} onOpenPaper={onOpenPaper} onLeave={setLeaving} />}
            {tab === 'takeaways' && <TakeawaysTab paper={paper} />}
            {tab === 'flashcards' && <FlashcardsTab paper={paper} active={open} />}
            {tab === 'ask' && <AskTab paper={paper} />}
            {tab === 'cite' && <CiteTab paper={paper} onLeave={setLeaving} />}
          </div>
        </div>
      )}

      <LeaveDialog
        url={leaving}
        onStay={() => setLeaving(null)}
        onReadHere={paper.arxivId && tab !== 'read' ? () => { setLeaving(null); setTab('read'); } : undefined}
      />
    </div>
  );
}

/* ---------------- Leaving the site ---------------- */

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'the source';
  }
};

/** Asks before sending the reader to another site, and offers to keep reading here. */
function LeaveDialog({ url, onStay, onReadHere }: { url: string | null; onStay: () => void; onReadHere?: () => void }) {
  // Keep the last URL while the dialog animates closed.
  const [shown, setShown] = useState(url);
  if (url && url !== shown) setShown(url);
  const host = shown ? hostOf(shown) : '';

  return (
    <Dialog open={!!url} onClose={onStay} label="Leaving ResearchTea" className="max-w-md! sm:max-w-md!">
      <div className="p-6 sm:p-7">
        <p className="text-[13px] text-accent-text">One second</p>
        <h3 className="mt-1 font-serif text-2xl leading-tight font-medium">You’re about to leave ResearchTea</h3>
        <p className="mt-3 leading-relaxed text-muted">
          This opens the original document on <span className="font-medium text-ink">{host}</span> in a new tab, exactly as its authors published it. We don’t
          change it or host it.
        </p>
        <p className="mt-2 leading-relaxed text-muted">Your summary, notes and flashcards stay right here for when you’re back.</p>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <a href={shown ?? '#'} target="_blank" rel="noreferrer" onClick={onStay} className="btn btn-secondary h-10 px-4">
            Take me to {host} <ExternalLink className="size-3.5" />
          </a>
          <button onClick={onReadHere ?? onStay} data-autofocus className="btn btn-primary h-10 px-4">
            {onReadHere ? 'Read it here instead' : 'Stay on ResearchTea'}
          </button>
        </div>
      </div>
    </Dialog>
  );
}

/* ---------------- Read paper ---------------- */

/** The original PDF, served by arXiv and shown inside ResearchTea. */
function ReadTab({ paper, onAsk, onLeave }: { paper: ResearchPaper; onAsk: () => void; onLeave: (url: string) => void }) {
  const pdf = `https://arxiv.org/pdf/${paper.arxivId}`;
  // Phone browsers can't show a PDF inside a page, so they get a direct button instead.
  const canEmbed = useMemo(() => window.innerWidth >= 768 && !window.matchMedia('(pointer: coarse)').matches, []);

  if (!canEmbed) {
    return (
      <div className="grid h-full place-items-center px-6 py-10 text-center">
        <div className="max-w-xs">
          <BookOpen className="mx-auto size-8 text-faint" />
          <h3 className="mt-4 font-serif text-xl font-medium">Read the full paper</h3>
          <p className="mt-2 text-muted">Phones can’t show a PDF inside the page. Open it in a new tab, or ask the AI about it right here.</p>
          <div className="mt-6 flex flex-col gap-2">
            <button onClick={() => onLeave(pdf)} className="btn btn-primary h-11">
              Open the PDF <ExternalLink className="size-3.5" />
            </button>
            <button onClick={onAsk} className="btn btn-secondary h-11">
              <Sparkles className="size-4" /> Ask AI about this paper
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-sunken/50 px-6 py-1.5 text-[13px] text-muted sm:px-10">
        <span>The original paper, unedited, shown here straight from arXiv.</span>
        <span className="-mr-2 flex items-center">
          <button onClick={onAsk} className="btn btn-quiet h-8 text-[13px]">
            <Sparkles className="size-3.5" /> Ask AI about it
          </button>
          <button onClick={() => onLeave(pdf)} className="btn btn-quiet h-8 text-[13px]">
            Open on arXiv <ExternalLink className="size-3.5" />
          </button>
        </span>
      </div>
      <div className="relative min-h-0 flex-1 bg-sunken">
        <p className="absolute inset-0 grid place-items-center text-sm text-muted">Loading the paper from arXiv</p>
        <iframe src={pdf} title={`${paper.title} (PDF)`} referrerPolicy="no-referrer" className="relative size-full border-0" />
      </div>
    </div>
  );
}

const sectionTitle = 'font-serif text-lg font-medium';

/* ---------------- Summary ---------------- */

function SummaryTab({ paper, onOpenPaper, onLeave }: { paper: ResearchPaper; onOpenPaper: (p: ResearchPaper) => void; onLeave: (url: string) => void }) {
  const { state, papers, recordLanguage } = useStore();
  const { requestNotes, notesStatus } = usePapers();
  const [lang, setLang] = useState<SupportedLanguage>(state.preferredLanguage);
  const [notesError, setNotesError] = useState<string | null>(null);
  const speech = useSpeech();
  const summary = summaryIn(paper, lang);
  const translating = !summary.translated && notesStatus(paper.id) === 'loading';

  // Only count a language toward the Polyglot badge when a real translation was shown.
  useEffect(() => {
    if (summary.translated) recordLanguage(lang);
  }, [lang, summary.translated, recordLanguage]);

  // A new paper has no Hindi or Marathi summary yet: ask the AI for one the first time it is needed.
  useEffect(() => {
    if (summary.translated || paper.source !== 'live' || notesStatus(paper.id) !== 'idle') return;
    requestNotes(paper).then(setNotesError);
  }, [summary.translated, paper, notesStatus, requestNotes]);

  // Read next: nearest papers in embedding space, or shared tags when a paper has no vector.
  const related = useMemo(() => {
    const others = papers.filter((p) => p.id !== paper.id);
    if (paper.vec) {
      const self = decodeVec(paper.vec);
      const near = others
        .filter((p) => p.vec)
        .map((p) => ({ p, score: cosine(self, decodeVec(p.vec!)) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
      if (near.length) return near.map((x) => x.p);
    }
    const tags = new Set(paper.tags.map((t) => t.toLowerCase()));
    return others
      .map((p) => ({ p, score: (p.domain === paper.domain ? 2 : 0) + p.tags.filter((t) => tags.has(t.toLowerCase())).length }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.p.brewCount - a.p.brewCount)
      .slice(0, 3)
      .map((x) => x.p);
  }, [paper, papers]);

  return (
    <div className="space-y-10">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="Summary language" className="flex rounded-lg bg-sunken p-0.5">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                role="radio"
                aria-checked={lang === l.id}
                lang={l.id}
                onClick={() => {
                  speech.stop();
                  setLang(l.id);
                }}
                className={`rounded-md px-3 py-1.5 text-sm transition ${lang === l.id ? 'bg-surface font-medium shadow-sm' : 'text-muted hover:text-ink'}`}
              >
                {l.native}
              </button>
            ))}
          </div>
          {speech.supported && (
            <button onClick={() => (speech.speaking ? speech.stop() : speech.speak(summary.text, summary.lang))} className="btn btn-quiet h-9">
              {speech.speaking ? <Square className="size-3.5 fill-current" /> : <Volume2 className="size-4" />}
              {speech.speaking ? 'Stop' : 'Listen'}
            </button>
          )}
        </div>
        {!summary.translated && (
          <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-sunken px-4 py-3 text-sm text-muted" aria-live="polite">
            {translating ? (
              <>
                <span className="size-3.5 animate-spin rounded-full border-2 border-line-strong border-t-accent" aria-hidden />
                Translating into <span lang={lang}>{LANGUAGES.find((l) => l.id === lang)?.native}</span>. Here it is in English meanwhile.
              </>
            ) : (
              <>
                <span>{notesError ?? 'The translation is not available yet.'} Showing English.</span>
                <button onClick={() => requestNotes(paper).then(setNotesError)} className="font-medium text-ink underline underline-offset-4">
                  Try again
                </button>
              </>
            )}
          </p>
        )}
        <p key={`${lang}-${summary.translated}`} lang={summary.lang} className="mt-6 animate-toast-in font-serif text-[1.35rem] leading-[1.6] text-pretty">
          {summary.text}
        </p>
        <p className="mt-3 text-xs text-faint">AI-written summary. Check the original before citing it.</p>
      </section>

      {paper.practicalImpact && (
        <section className="border-l-2 border-accent pl-5">
          <h3 className={sectionTitle}>Why it matters</h3>
          <p className="mt-2 leading-relaxed text-muted">{paper.practicalImpact}</p>
        </section>
      )}

      {paper.ai && <RankingSection ai={paper.ai} origins={paper.origins} />}

      {paper.projectPage && (
        <button onClick={() => onLeave(paper.projectPage!)} className="btn btn-secondary">
          Project page <ExternalLink className="size-3.5" />
        </button>
      )}

      <details className="group border-y border-line py-4" open={paper.source === 'live'}>
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
          Original abstract
          <ChevronRight className="size-4 text-faint transition group-open:rotate-90" />
        </summary>
        <p className="mt-3 leading-relaxed text-muted">{paper.abstract}</p>
      </details>

      {related.length > 0 && (
        <section>
          <h3 className={sectionTitle}>Read next</h3>
          <ul className="mt-3 divide-y divide-line">
            {related.map((p) => (
              <li key={p.id}>
                <button onClick={() => onOpenPaper(p)} className="group flex w-full items-baseline justify-between gap-4 py-3 text-left">
                  <span className="font-serif text-[17px] leading-snug group-hover:text-accent-text">{p.title}</span>
                  <span className="shrink-0 text-[13px] text-faint">{p.readingTimeMinutes} min</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* ---------------- Why it ranks here ---------------- */

function RankingSection({ ai, origins }: { ai: PaperAI; origins?: string[] }) {
  const rows = (Object.keys(SIGNAL_LABEL) as (keyof AISignals)[]).map((key) => ({ key, label: SIGNAL_LABEL[key], value: ai.signals[key] }));
  const reviewed = ai.signals.judge !== null;

  return (
    <section aria-labelledby="ranking-heading" className="rounded-xl border border-line p-5">
      <div className="flex items-baseline justify-between gap-4">
        <h3 id="ranking-heading" className={sectionTitle}>
          Why it ranks #{ai.rank} today
        </h3>
        <p className="text-sm text-muted">
          Score <span className="font-medium text-ink tabular-nums">{ai.score}</span> of 100
        </p>
      </div>

      <dl className="mt-4 space-y-2.5">
        {rows.map((r) => (
          <div key={r.key} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-[13px]">
            <dt className="text-muted">{r.label}</dt>
            <dd className="h-1.5 overflow-hidden rounded-full bg-sunken">
              <div className="h-full rounded-full bg-accent" style={{ width: `${Math.round((r.value ?? 0) * 100)}%` }} />
            </dd>
            <dd className="text-right text-muted tabular-nums">{r.value === null ? 'n/a' : Math.round(r.value * 100)}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-4 text-[13px] leading-relaxed text-muted">
        {reviewed
          ? `The AI reviewer read the abstract and rated it ${ai.novelty}/10 for novelty, ${ai.impact}/10 for impact and ${ai.clarity}/10 for clarity.`
          : 'This paper was ranked on community interest, freshness and topic fit. The AI reviewer reads only the top candidates of each run.'}
        {origins && origins.length > 0 && ` Found in ${origins.join(', ')}.`}
      </p>
    </section>
  );
}

/* ---------------- AI study notes ---------------- */

/** Offers to write takeaways and flashcards for a new paper. Hidden once they exist. */
function NotesPrompt({ paper, what }: { paper: ResearchPaper; what: string }) {
  const { hasNotes, notesStatus, requestNotes } = usePapers();
  const [error, setError] = useState<string | null>(null);
  if (paper.source !== 'live' || hasNotes(paper.id)) return null;
  const loading = notesStatus(paper.id) === 'loading';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-sunken px-4 py-3 text-sm" aria-live="polite">
      <p className="text-muted">{error ?? `These ${what} are lifted from the abstract. The AI can write clearer ones.`}</p>
      <button onClick={() => requestNotes(paper).then(setError)} disabled={loading} className="btn btn-secondary h-9">
        {loading ? <span className="size-3.5 animate-spin rounded-full border-2 border-line-strong border-t-accent" aria-hidden /> : <Sparkles className="size-4" />}
        {loading ? 'Writing' : error ? 'Try again' : 'Write with AI'}
      </button>
    </div>
  );
}

/* ---------------- Takeaways ---------------- */

function TakeawaysTab({ paper }: { paper: ResearchPaper }) {
  return (
    <div className="space-y-8">
      <NotesPrompt paper={paper} what="takeaways" />
      <ol className="divide-y divide-line border-y border-line">
        {paper.keyTakeaways.map((t, i) => (
          <li key={i} className="flex gap-5 py-5">
            <span className="font-mono text-sm leading-7 text-faint">{String(i + 1).padStart(2, '0')}</span>
            <p className="text-[17px] leading-relaxed">{t}</p>
          </li>
        ))}
      </ol>
      {paper.tags.length > 0 && <p className="text-sm text-muted">Topics: {paper.tags.join(', ')}</p>}
    </div>
  );
}

/* ---------------- Flashcards ---------------- */

function FlashcardsTab({ paper, active }: { paper: ResearchPaper; active: boolean }) {
  const { state, reviewCard } = useStore();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const cards = paper.flashcards;
  const card = cards[index];
  const review = card ? state.srs[card.id] : undefined;

  const go = (i: number) => {
    setIndex((i + cards.length) % cards.length);
    setFlipped(false);
  };
  const rate = (r: ReviewRating) => {
    reviewCard(card.id, r);
    if (cards.length > 1) go(index + 1);
    else setFlipped(false);
  };

  useHotkeys(
    {
      ' ': () => setFlipped((f) => !f),
      arrowright: () => go(index + 1),
      arrowleft: () => go(index - 1),
      '1': () => flipped && rate('again'),
      '2': () => flipped && rate('good'),
      '3': () => flipped && rate('easy'),
    },
    active && !!card,
  );

  if (!card) return <p className="text-muted">No flashcards for this paper yet.</p>;

  return (
    <div className="space-y-4">
      <NotesPrompt paper={paper} what="flashcards" />
      <div className="flex items-center justify-between text-[13px] text-muted">
        <span className="tabular-nums">
          Card {index + 1} of {cards.length}
        </span>
        <span className={review && !isDue(review) ? 'text-accent-text' : ''}>
          {review ? (isDue(review) ? 'Due for review' : `Next review ${formatDate(review.due)}`) : 'New card'}
        </span>
      </div>

      <Flashcard card={card} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />

      {flipped ? (
        <RatingBar review={review} onRate={rate} />
      ) : (
        cards.length > 1 && (
          <div className="flex items-center justify-center gap-3">
            <button onClick={() => go(index - 1)} className="icon-btn" aria-label="Previous card">
              <ChevronLeft className="size-4" />
            </button>
            <div className="flex gap-1.5">
              {cards.map((c, i) => (
                <span key={c.id} className={`size-1.5 rounded-full ${i === index ? 'bg-ink' : 'bg-line-strong'}`} />
              ))}
            </div>
            <button onClick={() => go(index + 1)} className="icon-btn" aria-label="Next card">
              <ChevronRight className="size-4" />
            </button>
          </div>
        )
      )}
      <p className="text-center text-[13px] text-faint">Rate how well you knew it. Harder cards come back sooner.</p>
    </div>
  );
}

/* ---------------- Ask ---------------- */

const SUGGESTIONS = ['Explain it simply', 'What is the main method?', 'What results does it report?', 'What are the limitations?'];

function AskTab({ paper }: { paper: ResearchPaper }) {
  return (
    <Chat
      paper={paper}
      intro={
        paper.arxivId
          ? 'Ask anything about this paper. I search its full text on arXiv, answer from the passages I find, and point to the sections they came from.'
          : 'Ask anything about this paper. I answer from its abstract and notes, and say so when something is not covered.'
      }
      suggestions={SUGGESTIONS}
      placeholder="Ask about the method, results or limitations"
    />
  );
}

/* ---------------- Cite ---------------- */

function CiteTab({ paper, onLeave }: { paper: ResearchPaper; onLeave: (url: string) => void }) {
  const toast = useToast();
  const [style, setStyle] = useState<CitationStyle>('apa');
  const [copied, setCopied] = useState(false);
  const text = cite(paper, style);

  const copy = async () => {
    if (await copyText(text)) {
      setCopied(true);
      toast(`${style === 'bibtex' ? 'BibTeX' : style.toUpperCase()} citation copied`);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div role="radiogroup" aria-label="Citation style" className="flex rounded-lg bg-sunken p-0.5">
          {(['apa', 'mla', 'bibtex'] as const).map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={style === s}
              onClick={() => setStyle(s)}
              className={`rounded-md px-3.5 py-1.5 text-sm transition ${style === s ? 'bg-surface font-medium shadow-sm' : 'text-muted hover:text-ink'}`}
            >
              {s === 'bibtex' ? 'BibTeX' : s.toUpperCase()}
            </button>
          ))}
        </div>
        <button onClick={copy} className="btn btn-secondary h-9">
          {copied ? <Check className="size-4 text-accent-text" /> : <Copy className="size-4" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="scroll-thin overflow-x-auto rounded-lg border border-line bg-sunken p-5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap">{text}</pre>
      <p className="text-[13px] text-muted">
        Built from the paper's metadata. Check names and venue against the{' '}
        <button onClick={() => onLeave(paper.url)} className="text-accent-text underline underline-offset-2">
          original source
        </button>
        .
      </p>
    </div>
  );
}
