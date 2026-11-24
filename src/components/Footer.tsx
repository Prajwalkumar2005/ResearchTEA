import React from 'react';
import { Coffee, Globe, Code2 } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 bg-tea-100/60 dark:bg-stone-900/60 border-t border-tea-200/80 dark:border-stone-800 py-10 px-4 sm:px-6 lg:px-8 text-stone-600 dark:text-stone-400 text-xs sm:text-sm">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-700 text-white font-bold">
            ☕
          </div>
          <div>
            <div className="font-serif font-bold text-stone-900 dark:text-stone-100">
              ResearchTea
            </div>
            <p className="text-xs text-stone-500">
              Stay curious. Stay relevant. One platform, every discovery.
            </p>
          </div>
        </div>

        {/* Attributions and Policies */}
        <div className="text-center md:text-left text-xs text-stone-500 space-y-1">
          <p>
            Data sourced ethically from OpenAlex, arXiv, Semantic Scholar, and official research publishers.
          </p>
          <p>
            Respects copyright, licenses, and fair-use educational principles. Preprints labeled accurately.
          </p>
        </div>

        {/* Links */}
        <div className="flex items-center gap-4 text-xs">
          <a
            href="https://github.com/Prajwalkumar2005/ResearchTEA"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 hover:text-amber-700 dark:hover:text-amber-400 transition"
          >
            <Code2 className="w-4 h-4" />
            <span>GitHub Repository</span>
          </a>
        </div>

      </div>
    </footer>
  );
};

