import { memo } from 'react';
import { Check } from 'lucide-react';
import { summaryIn } from '../lib/meta';
import { DomainChip } from './DomainChip';
import { AIScore, SaveButton, cardMeta, labLine, type PaperItemProps } from './PaperCard';

export const PaperListItem = memo(function PaperListItem({ paper, language, isBookmarked, isRead, onToggleBookmark, onOpen }: PaperItemProps) {
  const summary = summaryIn(paper, language);

  return (
    <article className="group relative flex gap-6 py-6">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2">
          <DomainChip domain={paper.domain} />
          {paper.ai && <AIScore ai={paper.ai} />}
        </p>
        <h3 className="mt-3 font-serif text-xl leading-snug font-medium text-balance transition-colors group-hover:text-accent-text">
          <button
            onClick={() => onOpen(paper)}
            className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
          >
            {paper.title}
          </button>
        </h3>
        <p lang={summary.lang} className="mt-2 line-clamp-2 max-w-3xl text-[15px] leading-relaxed text-muted">
          {summary.text}
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-x-2 text-[13px] text-faint tabular-nums">
          <span className="max-w-[16rem] truncate">{labLine(paper)}</span>
          <span aria-hidden>·</span>
          <span>{paper.readingTimeMinutes} min read</span>
          <span aria-hidden>·</span>
          <span>{cardMeta(paper)}</span>
          {isRead && (
            <span className="ml-1 flex items-center gap-1 text-accent-text">
              <Check className="size-3.5" /> Read
            </span>
          )}
        </p>
      </div>
      <div className="relative z-10 -mr-2 shrink-0">
        <SaveButton paper={paper} isBookmarked={isBookmarked} onToggle={onToggleBookmark} />
      </div>
    </article>
  );
});
