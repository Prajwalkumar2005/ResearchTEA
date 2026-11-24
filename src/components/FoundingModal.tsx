import React from 'react';
import { Crown, Check, X, Sparkles, Shield, Gift } from 'lucide-react';

interface FoundingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FoundingModal: React.FC<FoundingModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div 
        className="bg-white dark:bg-stone-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-amber-300 dark:border-amber-600/40 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow backdrop */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />

        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Crown className="w-4 h-4" />
          <span>Founding 50 Access Program</span>
        </div>

        <h3 className="font-serif text-2xl font-bold text-stone-900 dark:text-stone-50 leading-tight">
          Join the early circle of builders & researchers.
        </h3>

        <p className="text-sm text-stone-600 dark:text-stone-300 mt-2 leading-relaxed">
          The first 50 eligible students, engineers, and researchers receive 12 months of unlocked Premium access to support our early validation and product feedback loop.
        </p>

        <div className="mt-5 space-y-2.5">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span><strong>Full Multilingual AI Summaries</strong> in English, Hindi & Marathi</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span><strong>Unlimited "Ask This Paper"</strong> deep contextual Q&A</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span><strong>Spaced-Repetition Flashcards</strong> with sync across all devices</span>
          </div>
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span><strong>Founding Badge</strong> & direct roadmap advisory channel</span>
          </div>
        </div>

        <div className="mt-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/50 flex items-center justify-between">
          <div>
            <div className="text-xs text-stone-500">Early Spots Left</div>
            <div className="text-xl font-bold text-amber-700 dark:text-amber-400">19 of 50 remaining</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-stone-400 line-through">₹4,999 / yr</div>
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">100% Free (12 Mo)</div>
          </div>
        </div>

        <button
          onClick={() => {
            alert('Congratulations! Your Founding 50 spot has been reserved for this session. Welcome to ResearchTea! ☕');
            onClose();
          }}
          className="w-full mt-5 py-3 rounded-2xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-sm shadow-lg shadow-amber-900/20 active:scale-98 transition flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>Claim Founding Pass</span>
        </button>

        <p className="text-[11px] text-center text-stone-400 mt-3">
          No credit card required. Strictly adheres to open research attribution standards.
        </p>
      </div>
    </div>
  );
};
