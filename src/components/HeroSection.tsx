import { useState } from 'react';
import { ArrowRight, Clock, Quote } from 'lucide-react';
import { useStore } from '../state/store';
import { LANGUAGES, summaryIn } from '../lib/meta';
import { compactNumber, formatDate } from '../lib/date';
import type { ResearchPaper, SupportedLanguage } from '../types';
import { DomainChip } from './DomainChip';
import { AIScore, labLine } from './PaperCard';

interface HeroSectionProps {
  featured: ResearchPaper;
  liveCount: number;
  loading: boolean;
  onRead: (paper: ResearchPaper) => void;
  onBrowse: () => void;
}

const today = new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

export function HeroSection({ featured, liveCount, loading, onRead, onBrowse }: HeroSectionProps) {
  const { state } = useStore();

  return (
    <section className="border-b border-line">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-12 sm:px-8 sm:py-16 lg:min-h-[min(calc(100dvh-4rem),44rem)] lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <p className="flex animate-enter flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            <span>{today}</span>
            <span className="text-faint">{loading ? 'Ranking today’s papers' : liveCount ? `${liveCount} papers ranked today` : 'Showing the classics'}</span>
          </p>

          <h1 className="mt-6 animate-enter font-serif text-[2.75rem] leading-[1.04] font-medium text-balance [animation-delay:60ms] sm:text-6xl lg:text-[3.5rem] xl:text-[4.25rem]">
            Sip freshly brewed <br className="hidden xl:block" />
            frontier research <br className="hidden xl:block" />
            every morning.
          </h1>

          <p className="mt-6 max-w-md animate-enter text-[17px] leading-relaxed text-pretty text-muted [animation-delay:120ms]">
            AI reads today’s new research and picks what’s worth your time. Read it in English, <span lang="hi">हिन्दी</span> or <span lang="mr">मराठी</span>.
          </p>

          <div className="mt-8 flex animate-enter flex-wrap gap-3 [animation-delay:180ms]">
            <button onClick={() => onRead(featured)} className="btn btn-primary h-11 px-5">
              Read today's paper <ArrowRight className="size-4" />
            </button>
            <button onClick={onBrowse} className="btn btn-secondary h-11 px-5">
              Browse all papers
            </button>
          </div>

        </div>

        <div className="hidden animate-enter [animation-delay:140ms] md:block lg:col-span-6">
          <ReaderPreview key={featured.id} paper={featured} loading={loading} initialLang={state.preferredLanguage} onOpen={() => onRead(featured)} />
        </div>
      </div>
    </section>
  );
}

/** A working slice of the reader: the real summary, with a live language switch. */
function ReaderPreview({ paper, loading, initialLang, onOpen }: { paper: ResearchPaper; loading: boolean; initialLang: SupportedLanguage; onOpen: () => void }) {
  const [lang, setLang] = useState<SupportedLanguage>(initialLang);
  const summary = summaryIn(paper, lang);
  const isLive = paper.source === 'live';

  if (loading) {
    return (
      <div className="space-y-4 rounded-xl border border-line bg-surface p-8" aria-label="Loading today's paper">
        <div className="h-3 w-1/4 animate-pulse rounded bg-sunken" />
        <div className="h-7 w-5/6 animate-pulse rounded bg-sunken" />
        <div className="h-7 w-2/3 animate-pulse rounded bg-sunken" />
        <div className="h-24 w-full animate-pulse rounded-lg bg-sunken" />
      </div>
    );
  }

  return (
    <article className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_1px_0_var(--line),0_24px_48px_-24px_rgb(29_28_25/0.18)]">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
        <div className="flex gap-5 text-sm">
          <span className="border-b-2 border-accent pb-2.5 -mb-[13px] font-medium">Summary</span>
          <span className="text-faint">Takeaways</span>
          <span className="hidden text-faint sm:inline lg:hidden xl:inline">Flashcards</span>
          <span className="hidden text-faint xl:inline">Ask AI</span>
        </div>
        <div role="radiogroup" aria-label="Preview language" className="flex rounded-md bg-sunken p-0.5">
          {LANGUAGES.map((l) => (
            <button
              key={l.id}
              role="radio"
              aria-checked={lang === l.id}
              onClick={() => setLang(l.id)}
              lang={l.id}
              className={`rounded px-2.5 py-1 text-xs transition ${lang === l.id ? 'bg-surface font-medium text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
            >
              {l.native}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 pt-6 pb-5 sm:px-8 sm:pt-8">
        <p className="flex flex-wrap items-center gap-2 text-sm">
          {isLive && <span className="mr-1 font-medium text-accent-text">Today’s top paper</span>}
          <DomainChip domain={paper.domain} />
          {paper.ai && <AIScore ai={paper.ai} />}
        </p>
        <h2 className="mt-2 font-serif text-2xl leading-snug font-medium text-balance sm:text-[1.75rem]">{paper.title}</h2>
        <p className="mt-2 text-sm text-faint">{labLine(paper)}</p>

        <div className="mt-6 flex gap-3 rounded-lg bg-sunken p-4 sm:p-5">
          <Quote className="mt-1 size-4 shrink-0 text-faint" />
          <div key={lang} className="animate-toast-in">
            {!summary.translated && (
              <p className="mb-2 text-[13px] text-muted">
                Open the paper to have it translated into <span lang={lang}>{LANGUAGES.find((l) => l.id === lang)?.native}</span>. Showing English for now.
              </p>
            )}
            <p lang={summary.lang} className="text-[15px] leading-relaxed">
              {summary.text}
            </p>
          </div>
        </div>

      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-3.5 text-sm text-muted sm:px-8">
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" /> {paper.readingTimeMinutes} min read
          </span>
          <span className="hidden sm:inline">{isLive ? formatDate(paper.date) : `${compactNumber(paper.citations)} citations`}</span>
        </span>
        <button onClick={onOpen} className="btn btn-quiet -mr-2 text-accent-text">
          Open paper <ArrowRight className="size-4" />
        </button>
      </div>
    </article>
  );
}
