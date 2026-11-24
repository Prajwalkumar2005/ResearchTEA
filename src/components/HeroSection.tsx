import React from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Clock, 
  Award, 
  BookOpen, 
  Users, 
  FileText,
  CheckCircle2
} from 'lucide-react';
import { ResearchPaper } from '../types';

interface HeroSectionProps {
  featuredPaper: ResearchPaper;
  onReadFeatured: (paper: ResearchPaper) => void;
  totalPapersCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredPaper,
  onReadFeatured,
  totalPapersCount,
}) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-tea-100/60 to-tea-50 dark:from-stone-900/60 dark:to-stone-950 pt-8 pb-10 px-4 sm:px-6 lg:px-8 border-b border-tea-200/50 dark:border-stone-800/60">
      
      {/* Decorative ambient background glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-300/10 dark:bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-orange-300/10 dark:bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Hero Pitch */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-semibold border border-amber-500/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>One platform. Every important discovery.</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-stone-900 dark:text-stone-50 tracking-tight leading-tight">
              Sip freshly brewed <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 via-amber-600 to-amber-800 dark:from-amber-400 dark:via-amber-300 dark:to-amber-500">
                frontier research
              </span>{' '}
              every morning.
            </h1>

            <p className="text-base sm:text-lg text-stone-600 dark:text-stone-300 max-w-2xl leading-relaxed">
              Discover breakthrough papers, understand complex math in plain English, 
              हिन्दी, or मराठी, and retain concepts with AI flashcards before your coffee or tea cools down.
            </p>

            {/* Quick value badges */}
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-stone-600 dark:text-stone-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>OpenAlex & arXiv verified</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Multi-language AI breakdowns</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Flashcards & spaced repetition</span>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3 pt-4 max-w-md">
              <div className="p-3 rounded-2xl bg-white/80 dark:bg-stone-900/80 border border-tea-200/80 dark:border-stone-800 shadow-sm">
                <div className="text-xs text-stone-500 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-amber-600" /> Papers
                </div>
                <div className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 mt-1">
                  {totalPapersCount}+ Curated
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white/80 dark:bg-stone-900/80 border border-tea-200/80 dark:border-stone-800 shadow-sm">
                <div className="text-xs text-stone-500 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-600" /> Founding 50
                </div>
                <div className="text-lg sm:text-xl font-bold text-amber-700 dark:text-amber-400 mt-1">
                  31 / 50 Claimed
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white/80 dark:bg-stone-900/80 border border-tea-200/80 dark:border-stone-800 shadow-sm">
                <div className="text-xs text-stone-500 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-amber-600" /> Languages
                </div>
                <div className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 mt-1">
                  EN · HI · MR
                </div>
              </div>
            </div>
          </div>

          {/* Right Featured Paper Card ("Today's Brew") */}
          <div className="lg:col-span-5">
            <div className="relative group rounded-3xl p-6 bg-gradient-to-br from-amber-50 to-orange-50/70 dark:from-stone-900 dark:to-stone-900/90 border-2 border-amber-300/80 dark:border-amber-600/40 shadow-xl shadow-amber-900/5 transition hover:shadow-2xl">
              
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-amber-600 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                    ☕ Today's Fresh Brew
                  </span>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-600/10 text-amber-800 dark:text-amber-300 border border-amber-600/20">
                  {featuredPaper.teaBlend}
                </span>
              </div>

              <h3 className="font-serif text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-50 line-clamp-2 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                {featuredPaper.title}
              </h3>

              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                By {featuredPaper.authors.slice(0, 3).join(', ')} et al. · {featuredPaper.primaryAffiliation}
              </p>

              <div className="mt-3 p-3 rounded-xl bg-white/70 dark:bg-stone-800/70 border border-amber-200/50 dark:border-stone-700/60 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                <p className="line-clamp-3">
                  "{featuredPaper.summary.en}"
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 mt-4 pt-3 border-t border-amber-200/60 dark:border-stone-800">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 font-medium">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    {featuredPaper.readingTimeMinutes} min sip
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    {featuredPaper.citations.toLocaleString()} citations
                  </span>
                </div>

                <button
                  onClick={() => onReadFeatured(featuredPaper)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white font-medium text-xs shadow-md transition active:scale-95"
                >
                  <span>Sip Paper</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
