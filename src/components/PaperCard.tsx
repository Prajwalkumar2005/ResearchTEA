import React, { useState } from 'react';
import { 
  Bookmark, 
  Clock, 
  Award, 
  ExternalLink, 
  Sparkles, 
  BookOpen, 
  Languages, 
  ChevronDown, 
  ChevronUp,
  Share2
} from 'lucide-react';
import { ResearchPaper } from '../types';

interface PaperCardProps {
  paper: ResearchPaper;
  isBookmarked: boolean;
  onToggleBookmark: (paperId: string) => void;
  onOpenDetails: (paper: ResearchPaper) => void;
}

export const PaperCard: React.FC<PaperCardProps> = ({
  paper,
  isBookmarked,
  onToggleBookmark,
  onOpenDetails,
}) => {
  const [showSummaryPreview, setShowSummaryPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(paper.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getTeaBlendBadge = (blend: string) => {
    switch (blend) {
      case 'Quick Sip':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300/50';
      case 'Green Tea':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300/50';
      case 'Black Tea':
        return 'bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200 border-stone-300/50';
      case 'Steeped Deep':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border-blue-300/50';
      default:
        return 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border-purple-300/50';
    }
  };

  return (
    <div className="group flex flex-col bg-white dark:bg-stone-900 rounded-2xl border border-tea-200/80 dark:border-stone-800 hover:border-amber-400 dark:hover:border-amber-600/60 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
      
      {/* Top Banner & Metadata */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Tea Blend pills */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-tea-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                {paper.domain}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getTeaBlendBadge(paper.teaBlend)}`}>
                {paper.teaBlend}
              </span>
              {paper.isPreprint && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300">
                  Preprint
                </span>
              )}
            </div>

            {/* Bookmark button */}
            <button
              onClick={() => onToggleBookmark(paper.id)}
              className={`p-1.5 rounded-lg transition ${
                isBookmarked
                  ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/60'
                  : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-tea-50 dark:hover:bg-stone-800'
              }`}
              title={isBookmarked ? 'Remove Bookmark' : 'Bookmark this Paper'}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-600' : ''}`} />
            </button>
          </div>

          {/* Paper Title */}
          <h3 
            onClick={() => onOpenDetails(paper)}
            className="font-serif text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 cursor-pointer transition-colors leading-snug line-clamp-2"
          >
            {paper.title}
          </h3>

          {/* Authors and Affiliation */}
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1.5 line-clamp-1">
            {paper.authors.join(', ')}
          </p>
          <p className="text-[11px] font-medium text-amber-800/80 dark:text-amber-400/80 mt-0.5">
            🏛️ {paper.primaryAffiliation} · {paper.publishedIn}
          </p>

          {/* Quick Sip Summary Accordion */}
          <div className="mt-3.5 pt-3 border-t border-tea-100 dark:border-stone-800">
            <button
              onClick={() => setShowSummaryPreview(!showSummaryPreview)}
              className="w-full flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 hover:text-amber-700 dark:hover:text-amber-400 transition"
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>AI Quick Sip Summary</span>
              </span>
              {showSummaryPreview ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showSummaryPreview ? (
              <div className="mt-2 text-xs text-stone-600 dark:text-stone-300 bg-tea-50/70 dark:bg-stone-800/60 p-2.5 rounded-xl border border-tea-200/50 dark:border-stone-700/60 leading-relaxed transition-all">
                <p>{paper.summary.en}</p>
                <div className="mt-2 pt-2 border-t border-tea-200/40 dark:border-stone-700/40 flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-400">
                  <Languages className="w-3 h-3" />
                  <span>Also available in हिन्दी & मराठी</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 mt-1.5 leading-relaxed">
                {paper.summary.en}
              </p>
            )}
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mt-3">
            {paper.tags.slice(0, 3).map((tag) => (
              <span 
                key={tag}
                className="text-[10px] px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Bar: stats and read CTA */}
        <div className="mt-4 pt-3 border-t border-tea-100 dark:border-stone-800/80 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 font-medium" title="Estimated reading time">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              {paper.readingTimeMinutes}m
            </span>
            <span className="flex items-center gap-1" title="Citations">
              <Award className="w-3.5 h-3.5 text-stone-400" />
              {paper.citations.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleShare}
              className="p-1.5 rounded-lg hover:bg-tea-100 dark:hover:bg-stone-800 transition"
              title={copied ? "Link Copied!" : "Copy Link"}
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => onOpenDetails(paper)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-600/10 hover:bg-amber-600 text-amber-800 dark:text-amber-300 hover:text-white font-medium transition active:scale-95"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Read</span>
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};
