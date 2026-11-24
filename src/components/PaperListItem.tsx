import React from 'react';
import { 
  Bookmark, 
  Clock, 
  Award, 
  BookOpen, 
  Languages, 
  ExternalLink 
} from 'lucide-react';
import { ResearchPaper } from '../types';

interface PaperListItemProps {
  paper: ResearchPaper;
  isBookmarked: boolean;
  onToggleBookmark: (paperId: string) => void;
  onOpenDetails: (paper: ResearchPaper) => void;
}

export const PaperListItem: React.FC<PaperListItemProps> = ({
  paper,
  isBookmarked,
  onToggleBookmark,
  onOpenDetails,
}) => {
  return (
    <div className="group bg-white dark:bg-stone-900 rounded-2xl border border-tea-200/80 dark:border-stone-800 hover:border-amber-400 dark:hover:border-amber-600/60 p-4 sm:p-5 shadow-sm hover:shadow-md transition flex flex-col md:flex-row md:items-center justify-between gap-4">
      
      {/* Left Details */}
      <div className="flex-1 space-y-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-tea-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
            {paper.domain}
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            {paper.teaBlend}
          </span>
          <span className="text-[11px] text-stone-400">
            {paper.date}
          </span>
        </div>

        <h3 
          onClick={() => onOpenDetails(paper)}
          className="font-serif text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 cursor-pointer transition-colors leading-snug"
        >
          {paper.title}
        </h3>

        <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-1">
          {paper.authors.join(', ')} · <span className="font-medium text-stone-600 dark:text-stone-300">{paper.primaryAffiliation}</span>
        </p>

        <p className="text-xs text-stone-600 dark:text-stone-300 line-clamp-2 pt-0.5">
          {paper.summary.en}
        </p>
      </div>

      {/* Right Stats & Actions */}
      <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-tea-100 dark:border-stone-800">
        
        <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-stone-400">
          <span className="flex items-center gap-1 font-medium">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            {paper.readingTimeMinutes} min
          </span>
          <span className="flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-stone-400" />
            {paper.citations.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleBookmark(paper.id)}
            className={`p-2 rounded-xl transition ${
              isBookmarked
                ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/60'
                : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-tea-50 dark:hover:bg-stone-800'
            }`}
            title={isBookmarked ? 'Remove Bookmark' : 'Bookmark'}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-600' : ''}`} />
          </button>

          <button
            onClick={() => onOpenDetails(paper)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-medium text-xs shadow-sm transition active:scale-95"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Read Summary</span>
          </button>
        </div>

      </div>

    </div>
  );
};
