import React from 'react';
import { Sparkles, TrendingUp } from 'lucide-react';
import { TECH_TEA_NEWS } from '../data/mockPapers';

export const TechTeaTicker: React.FC = () => {
  return (
    <div className="bg-tea-100/70 dark:bg-stone-900/80 border-y border-tea-200/50 dark:border-stone-800 backdrop-blur-sm py-2 px-4 overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center text-xs md:text-sm">
        <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-400 shrink-0 mr-4 tracking-wide uppercase">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-600"></span>
          </span>
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Tech Tea Ticker:</span>
        </div>

        <div className="flex items-center gap-8 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap text-stone-700 dark:text-stone-300">
          {TECH_TEA_NEWS.map((item) => (
            <div key={item.id} className="inline-flex items-center gap-2 group cursor-pointer hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
              {item.hot && (
                <span className="bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-semibold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5" /> HOT
                </span>
              )}
              <span className="font-medium">{item.title}</span>
              <span className="text-stone-400 text-xs">({item.time})</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
