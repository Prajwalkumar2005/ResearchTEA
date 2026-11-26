import { memo } from 'react';
import { Bookmark, Check, Share2, Sparkles } from 'lucide-react';
import { compactNumber, formatDate } from '../lib/date';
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

export function PaperTags({ paper }: { paper: ResearchPaper }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
      <span className="text-accent-text">{paper.domain}</span>
      <span className="text-muted">{paper.teaBlend}</span>
      {paper.isPreprint && (
        <span className="rounded border border-line-strong px-1.5 text-xs leading-5 text-muted" title="Not yet peer reviewed">
          Preprint
        </span>
      )}
      {paper.ai && <AIScore ai={paper.ai} />}
    </p>
  );
}

/** The pipeline's score, with the breakdown one click away in the paper view. */
export function AIScore({ ai }: { ai: PaperAI }) {
  const reviewed = ai.signals.judge !== null;
  return (
    <span
      className="inline-flex items-center gap-1 rounded bg-accent-soft px-1.5 text-xs leading-5 font-medium text-accent-text tabular-nums"
      title={reviewed ? `Ranked #${ai.rank}. AI review: novelty ${ai.novelty}/10, impact ${ai.impact}/10, clarity ${ai.clarity}/10` : `Ranked #${ai.rank} on community interest, freshness and topic fit`}
    >
      <Sparkles className="size-3" aria-hidden />
      <span className="sr-only">AI score</span>
      {ai.score}
    </span>
  );
}

/** Upvotes for live papers, citations for classics. */
export function PaperStat({ paper }: { paper: ResearchPaper }) {
  if (paper.source === 'live') {
    if (paper.upvotes) return <span title="Upvotes on Hugging Face Daily Papers">{paper.upvotes} upvotes</span>;
    return paper.citations ? <span>{compactNumber(paper.citations)} citations</span> : <span>New on arXiv</span>;
  }
  return (
    <span title={`${paper.citations.toLocaleString()} citations`}>{compactNumber(paper.citations)} citations</span>
  );
}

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

export const PaperCard = memo(function PaperCard({ paper, language, isBookmarked, isRead, onToggleBookmark, onOpen, onShare }: PaperItemProps) {
  return (
    <article className="group relative flex flex-col rounded-xl border border-line bg-surface p-5 transition duration-200 hover:-translate-y-0.5 hover:border-line-strong sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <PaperTags paper={paper} />
        <div className="-mt-2 -mr-2">
          <SaveButton paper={paper} isBookmarked={isBookmarked} onToggle={onToggleBookmark} />
        </div>
      </div>

      <h3 className="mt-3 font-serif text-xl leading-snug font-medium text-balance">
        <button
          onClick={() => onOpen(paper)}
          className="text-left after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
        >
          {paper.title}
        </button>
      </h3>
      <p className="mt-2 line-clamp-1 text-sm text-muted">
        {authorLine(paper.authors)}, {paper.primaryAffiliation}
      </p>

      <div className="mt-4 flex-1">
        <p lang={summaryIn(paper, language).lang} className="line-clamp-3 text-[15px] leading-relaxed text-ink/85">
          {summaryIn(paper, language).text}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4 text-[13px] text-muted">
        <span className="flex flex-wrap gap-x-4 tabular-nums">
          <span>{paper.readingTimeMinutes} min read</span>
          <PaperStat paper={paper} />
          <span className="hidden sm:inline">{formatDate(paper.date)}</span>
        </span>
        <span className="relative z-10 -my-2 -mr-2 flex items-center">
          {isRead && (
            <span className="mr-1 grid size-6 place-items-center text-accent-text" title="You've read this paper">
              <Check className="size-4" />
              <span className="sr-only">Read</span>
            </span>
          )}
          <button onClick={() => onShare(paper)} className="icon-btn" aria-label={`Share ${paper.title}`} title="Copy link">
            <Share2 className="size-4" />
          </button>
        </span>
      </div>
    </article>
  );
});
