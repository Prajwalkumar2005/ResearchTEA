import { memo } from 'react';
import { Check, Share2 } from 'lucide-react';
import { formatDate } from '../lib/date';
import { summaryIn } from '../lib/meta';
import { PaperStat, PaperTags, SaveButton, authorLine, type PaperItemProps } from './PaperCard';

export const PaperListItem = memo(function PaperListItem({ paper, language, isBookmarked, isRead, onToggleBookmark, onOpen, onShare }: PaperItemProps) {
  return (
    <article className="group relative grid gap-4 py-6 sm:grid-cols-[1fr_auto] sm:gap-8">
      <div className="min-w-0">
        <PaperTags paper={paper} />
        <h3 className="mt-2 font-serif text-xl leading-snug font-medium text-balance transition-colors group-hover:text-accent-text">
          <button
            onClick={() => onOpen(paper)}
            className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
          >
            {paper.title}
          </button>
        </h3>
        <p className="mt-1.5 line-clamp-1 text-sm text-muted">
          {authorLine(paper.authors)}, {paper.primaryAffiliation}
        </p>
        <p lang={summaryIn(paper, language).lang} className="mt-3 line-clamp-2 max-w-3xl text-[15px] leading-relaxed text-ink/85">
          {summaryIn(paper, language).text}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 text-[13px] text-muted sm:flex-col sm:items-end sm:justify-between">
        <span className="flex gap-4 tabular-nums sm:flex-col sm:items-end sm:gap-1">
          <span>{formatDate(paper.date)}</span>
          <span>{paper.readingTimeMinutes} min read</span>
          <PaperStat paper={paper} />
        </span>
        <span className="relative z-10 -mr-2 flex items-center">
          {isRead && (
            <span className="mr-1 flex items-center gap-1 text-accent-text">
              <Check className="size-3.5" /> Read
            </span>
          )}
          <button onClick={() => onShare(paper)} className="icon-btn" aria-label={`Share ${paper.title}`} title="Copy link">
            <Share2 className="size-4" />
          </button>
          <SaveButton paper={paper} isBookmarked={isBookmarked} onToggle={onToggleBookmark} />
        </span>
      </div>
    </article>
  );
});
