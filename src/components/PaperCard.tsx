import { memo } from 'react';
import { Bookmark, Check, Sparkles } from 'lucide-react';
import { DomainChip } from './DomainChip';
import { compactNumber, timeAgo } from '../lib/date';
import { summaryIn } from '../lib/meta';
import type { PaperAI, ResearchPaper, SupportedLanguage } from '../types';

export interface PaperItemProps {
  paper: ResearchPaper;
  language: SupportedLanguage;
  isBookmarked: boolean;
  isRead: boolean;
  onToggleBookmark: (id: string) => void;
  onOpen: (paper: ResearchPaper) => void;
  onShare: (paper: ResearchPaper) => void;
}

export const authorLine = (authors: string[], n = 2) => (authors.length > n ? `${authors.slice(0, n).join(', ')} et al.` : authors.join(', '));

/** The lab is the quickest credibility cue; fall back to the first author when there isn't one. */
export const labLine = (paper: ResearchPaper) =>
  paper.primaryAffiliation && paper.primaryAffiliation !== 'Independent researchers' ? paper.primaryAffiliation : authorLine(paper.authors, 1);

/** Category, preprint status and AI score: used in the paper view. */
export function PaperTags({ paper }: { paper: ResearchPaper }) {
  return (
    <p className="flex flex-wrap items-center gap-2 text-[13px]">
      <DomainChip domain={paper.domain} />
      {paper.ai && <AIScore ai={paper.ai} />}
      {paper.isPreprint && (
        <span className="text-xs text-faint" title="Not yet peer reviewed">
          Preprint
        </span>
      )}
    </p>
  );
}

/** The pipeline's score, with the breakdown in the paper view. */
export function AIScore({ ai }: { ai: PaperAI }) {
  const reviewed = ai.signals.judge !== null;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1 text-xs leading-none font-medium text-ink tabular-nums"
      title={reviewed ? `AI score ${ai.score}/100. Novelty ${ai.novelty}/10, impact ${ai.impact}/10, clarity ${ai.clarity}/10` : `AI score ${ai.score}/100`}
    >
      <Sparkles className="size-3 text-accent-text" aria-hidden />
      <span className="sr-only">AI score</span>
      {ai.score}
    </span>
  );
}

/** Upvotes for live papers, citations for classics. Used in the paper view. */
export function PaperStat({ paper }: { paper: ResearchPaper }) {
  if (paper.source === 'live') {
    if (paper.upvotes) return <span title="Upvotes on Hugging Face Daily Papers">{paper.upvotes} upvotes</span>;
    return paper.citations ? <span>{compactNumber(paper.citations)} citations</span> : <span>New on arXiv</span>;
  }
  return <span title={`${paper.citations.toLocaleString()} citations`}>{compactNumber(paper.citations)} citations</span>;
}

/** Freshness for new papers, citations for classics: the one number that helps choose. */
export const cardMeta = (paper: ResearchPaper) => (paper.source === 'live' ? timeAgo(paper.date) : `${compactNumber(paper.citations)} citations`);

export function SaveButton({ paper, isBookmarked, onToggle }: { paper: ResearchPaper; isBookmarked: boolean; onToggle: (id: string) => void }) {
  return (
    <button
      onClick={() => onToggle(paper.id)}
      aria-pressed={isBookmarked}
      aria-label={isBookmarked ? `Remove ${paper.title} from saved` : `Save ${paper.title}`}
      title={isBookmarked ? 'Saved' : 'Save'}
      className={`icon-btn relative z-10 ${isBookmarked ? 'text-accent-text' : ''}`}
    >
      <Bookmark className={`size-[18px] ${isBookmarked ? 'animate-pop fill-current' : ''}`} />
    </button>
  );
}

export const PaperCard = memo(function PaperCard({ paper, language, isBookmarked, isRead, onToggleBookmark, onOpen }: PaperItemProps) {
  const summary = summaryIn(paper, language);

  return (
    <article className="group relative flex flex-col rounded-2xl border border-line bg-surface p-5 transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_16px_32px_-24px_rgb(29_28_25/0.35)] sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <DomainChip domain={paper.domain} />
          {paper.ai && <AIScore ai={paper.ai} />}
        </span>
        <span className="-my-2 -mr-2">
          <SaveButton paper={paper} isBookmarked={isBookmarked} onToggle={onToggleBookmark} />
        </span>
      </div>

      <h3 className="mt-4 font-serif text-[1.3rem] leading-snug font-medium text-balance">
        <button
          onClick={() => onOpen(paper)}
          className="line-clamp-3 text-left after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
        >
          {paper.title}
        </button>
      </h3>
      <p className="mt-1.5 line-clamp-1 text-[13px] text-faint">{labLine(paper)}</p>

      <p lang={summary.lang} className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-muted">
        {summary.text}
      </p>

      <p className="mt-auto flex items-center gap-2 pt-5 text-[13px] text-faint tabular-nums">
        <span>{paper.readingTimeMinutes} min read</span>
        <span aria-hidden>·</span>
        <span>{cardMeta(paper)}</span>
        {isRead && (
          <span className="ml-auto flex items-center gap-1 text-accent-text">
            <Check className="size-3.5" /> Read
          </span>
        )}
      </p>
    </article>
  );
});
