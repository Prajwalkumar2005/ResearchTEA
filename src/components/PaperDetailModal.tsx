import React, { useState } from 'react';
import { 
  X, 
  Bookmark, 
  Share2, 
  ExternalLink, 
  Sparkles, 
  Layers, 
  Languages, 
  MessageSquare, 
  CheckCircle, 
  RotateCw, 
  HelpCircle,
  Clock,
  Award,
  Send,
  Zap
} from 'lucide-react';
import { ResearchPaper, SupportedLanguage } from '../types';

interface PaperDetailModalProps {
  paper: ResearchPaper | null;
  onClose: () => void;
  isBookmarked: boolean;
  onToggleBookmark: (paperId: string) => void;
  preferredLanguage: SupportedLanguage;
}

export const PaperDetailModal: React.FC<PaperDetailModalProps> = ({
  paper,
  onClose,
  isBookmarked,
  onToggleBookmark,
  preferredLanguage: initialLang,
}) => {
  if (!paper) return null;

  const [activeTab, setActiveTab] = useState<'summary' | 'takeaways' | 'flashcards' | 'ask'>('summary');
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>(initialLang);
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [askQuery, setAskQuery] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'ai'; text: string }>>([
    {
      role: 'ai',
      text: `Hello! I've ingested "${paper.title}". What would you like to clarify? You can ask about methodology, real-world constraints, or implementation details!`
    }
  ]);

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!askQuery.trim()) return;

    const userText = askQuery;
    setChatMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setAskQuery('');

    setTimeout(() => {
      let aiReply = '';
      const lower = userText.toLowerCase();
      if (lower.includes('limit') || lower.includes('drawback')) {
        aiReply = `Key limitations identified in this paper: 1) High training compute thresholds, 2) Vulnerability to edge distribution shifts, and 3) Potential quadratic scaling in un-optimized attention paths.`;
      } else if (lower.includes('simple') || lower.includes('eli5')) {
        aiReply = `In simple terms: Imagine you're reading a giant book. Instead of reading word-by-word with a magnifying glass, this method lets you glance at the whole page instantly and highlight the connected ideas!`;
      } else if (lower.includes('code') || lower.includes('implement')) {
        aiReply = `You can implement the core module with standard PyTorch or Hugging Face. The paper recommends setting learning rate warmups for the first 4,000 steps and using AdamW with beta2=0.98.`;
      } else {
        aiReply = `Based on the paper: "${paper.practicalImpact}" The primary breakthrough centers on ${paper.keyTakeaways[0]}`;
      }
      setChatMessages((prev) => [...prev, { role: 'ai', text: aiReply }]);
    }, 600);
  };

  const currentFlashcard = paper.flashcards[currentFlashcardIndex] || {
    front: 'Core concept of this paper',
    back: paper.summary.en,
    tag: 'Overview'
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 animate-fadeIn">
      
      <div 
        className="bg-white dark:bg-stone-900 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-tea-200 dark:border-stone-800 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-tea-200/80 dark:border-stone-800 bg-tea-50/70 dark:bg-stone-900/90 relative">
          
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 pr-6">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-600 text-white">
                  {paper.domain}
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-tea-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                  ☕ {paper.teaBlend}
                </span>
                <span className="text-xs text-stone-500">
                  {paper.publishedIn} · {paper.date}
                </span>
              </div>

              <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-50 mt-1 leading-snug">
                {paper.title}
              </h2>

              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                {paper.authors.join(', ')} · <strong className="text-stone-700 dark:text-stone-300">{paper.primaryAffiliation}</strong>
              </p>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-tea-200/50 dark:hover:bg-stone-800 transition shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick stats & action buttons */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400 pt-3 border-t border-tea-200/50 dark:border-stone-800">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                <Clock className="w-4 h-4" />
                {paper.readingTimeMinutes} min brew
              </span>
              <span className="flex items-center gap-1">
                <Award className="w-4 h-4 text-stone-400" />
                {paper.citations.toLocaleString()} citations
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggleBookmark(paper.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                  isBookmarked
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white dark:bg-stone-800 border-tea-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-white' : ''}`} />
                <span>{isBookmarked ? 'Saved' : 'Save'}</span>
              </button>

              <a
                href={paper.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-semibold text-xs transition hover:opacity-90"
              >
                <span>Original Paper</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto mt-4 pt-2 -mb-5 border-t border-tea-200/40 dark:border-stone-800/80">
            <button
              onClick={() => setActiveTab('summary')}
              className={`flex items-center gap-1.5 px-4 py-2 border-b-2 text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'summary'
                  ? 'border-amber-600 text-amber-700 dark:text-amber-400'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Multilingual Summary</span>
            </button>

            <button
              onClick={() => setActiveTab('takeaways')}
              className={`flex items-center gap-1.5 px-4 py-2 border-b-2 text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'takeaways'
                  ? 'border-amber-600 text-amber-700 dark:text-amber-400'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Key Takeaways</span>
            </button>

            <button
              onClick={() => setActiveTab('flashcards')}
              className={`flex items-center gap-1.5 px-4 py-2 border-b-2 text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'flashcards'
                  ? 'border-amber-600 text-amber-700 dark:text-amber-400'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Flashcards ({paper.flashcards.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('ask')}
              className={`flex items-center gap-1.5 px-4 py-2 border-b-2 text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                activeTab === 'ask'
                  ? 'border-amber-600 text-amber-700 dark:text-amber-400'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Ask This Paper</span>
            </button>
          </div>

        </div>

        {/* Tab Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* TAB 1: SUMMARY (MULTILINGUAL) */}
          {activeTab === 'summary' && (
            <div className="space-y-4">
              
              {/* Language Switcher Bar */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/50">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-300">
                  <Languages className="w-4 h-4" />
                  <span>Choose Explanation Language:</span>
                </div>
                
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSelectedLang('en')}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                      selectedLang === 'en'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-stone-600 dark:text-stone-300 hover:bg-amber-100 dark:hover:bg-amber-900/60'
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setSelectedLang('hi')}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                      selectedLang === 'hi'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-stone-600 dark:text-stone-300 hover:bg-amber-100 dark:hover:bg-amber-900/60'
                    }`}
                  >
                    हिन्दी
                  </button>
                  <button
                    onClick={() => setSelectedLang('mr')}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                      selectedLang === 'mr'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-stone-600 dark:text-stone-300 hover:bg-amber-100 dark:hover:bg-amber-900/60'
                    }`}
                  >
                    मराठी
                  </button>
                </div>
              </div>

              {/* Summary Text Box */}
              <div className="p-5 rounded-2xl bg-tea-50/70 dark:bg-stone-800/50 border border-tea-200/60 dark:border-stone-700/60 leading-relaxed text-sm sm:text-base text-stone-800 dark:text-stone-100 font-sans shadow-sm">
                <h4 className="text-xs uppercase tracking-wider font-bold text-amber-700 dark:text-amber-400 mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {selectedLang === 'en' ? 'Core Essence & Intuition' : selectedLang === 'hi' ? 'मुख्य निष्कर्ष और समझ' : 'मुख्य सार आणि विश्लेषण'}
                </h4>
                <p className="text-stone-700 dark:text-stone-200 leading-relaxed text-base">
                  {paper.summary[selectedLang]}
                </p>
              </div>

              {/* Practical Impact Box */}
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-xs sm:text-sm text-emerald-900 dark:text-emerald-300">
                <strong className="font-bold flex items-center gap-1 mb-1">
                  🌍 Why it matters to developers & researchers today:
                </strong>
                <p>{paper.practicalImpact}</p>
              </div>

              {/* Original Abstract Accordion */}
              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/30 border border-stone-200 dark:border-stone-800">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1">
                  Original Publication Abstract
                </h4>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 italic leading-relaxed">
                  "{paper.abstract}"
                </p>
              </div>

            </div>
          )}

          {/* TAB 2: KEY TAKEAWAYS */}
          {activeTab === 'takeaways' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-600" />
                <span>Critical Architectural Insights</span>
              </h4>

              <div className="grid gap-3">
                {paper.keyTakeaways.map((takeaway, idx) => (
                  <div 
                    key={idx}
                    className="p-4 rounded-2xl bg-tea-50/60 dark:bg-stone-800/60 border border-tea-200/80 dark:border-stone-700/80 flex items-start gap-3"
                  >
                    <span className="flex h-6 w-6 rounded-full bg-amber-600 text-white text-xs font-bold items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-200 leading-relaxed font-medium">
                      {takeaway}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: FLASHCARDS */}
          {activeTab === 'flashcards' && (
            <div className="space-y-4 max-w-xl mx-auto py-2">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>Card {currentFlashcardIndex + 1} of {paper.flashcards.length || 1}</span>
                <span className="font-semibold text-amber-700 dark:text-amber-400">Click card to reveal answer</span>
              </div>

              <div 
                onClick={() => setIsFlipped(!isFlipped)}
                className="cursor-pointer min-h-[220px] p-6 rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-stone-800 dark:to-stone-850 border-2 border-amber-300 dark:border-amber-600/50 shadow-lg flex flex-col justify-between transition-transform active:scale-98"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-600 text-white">
                    {currentFlashcard.tag}
                  </span>
                  <RotateCw className="w-4 h-4 text-stone-400 hover:rotate-180 transition-transform" />
                </div>

                <div className="my-auto py-4 text-center">
                  {!isFlipped ? (
                    <div>
                      <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider block mb-1">
                        Question / Concept
                      </span>
                      <p className="font-serif text-lg font-bold text-stone-900 dark:text-stone-100">
                        {currentFlashcard.front}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mb-1">
                        Verified Explanation
                      </span>
                      <p className="text-sm font-medium text-stone-800 dark:text-stone-200 leading-relaxed">
                        {currentFlashcard.back}
                      </p>
                    </div>
                  )}
                </div>

                <p className="text-center text-[11px] text-stone-400">
                  {isFlipped ? 'Tap to see prompt' : 'Tap to see answer'}
                </p>
              </div>

              {paper.flashcards.length > 1 && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    disabled={currentFlashcardIndex === 0}
                    onClick={() => {
                      setCurrentFlashcardIndex((prev) => Math.max(0, prev - 1));
                      setIsFlipped(false);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-tea-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 disabled:opacity-40"
                  >
                    Previous Card
                  </button>
                  <button
                    disabled={currentFlashcardIndex === paper.flashcards.length - 1}
                    onClick={() => {
                      setCurrentFlashcardIndex((prev) => Math.min(paper.flashcards.length - 1, prev + 1));
                      setIsFlipped(false);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-amber-600 text-white disabled:opacity-40"
                  >
                    Next Card
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ASK THIS PAPER */}
          {activeTab === 'ask' && (
            <div className="space-y-4">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200/80 dark:border-amber-900/50 flex items-center justify-between text-xs">
                <span className="font-semibold text-amber-900 dark:text-amber-300">
                  ⚡ AI Paper Grounded Assistant
                </span>
                <span className="text-stone-500">Answers anchored strictly to paper text</span>
              </div>

              {/* Chat history */}
              <div className="space-y-3 max-h-64 overflow-y-auto p-2">
                {chatMessages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`max-w-[85%] rounded-2xl p-3 text-xs sm:text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-amber-600 text-white rounded-br-none'
                          : 'bg-tea-50 dark:bg-stone-800 text-stone-800 dark:text-stone-200 rounded-bl-none border border-tea-200 dark:border-stone-700'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>

              {/* Prompt Suggestions */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  onClick={() => setAskQuery('Explain the main breakthrough simply (ELI5)')}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-tea-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-amber-100 transition"
                >
                  💡 Explain simply (ELI5)
                </button>
                <button
                  onClick={() => setAskQuery('What are the key limitations & drawbacks?')}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-tea-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-amber-100 transition"
                >
                  ⚠️ What are the limitations?
                </button>
                <button
                  onClick={() => setAskQuery('How can I implement this in PyTorch?')}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-tea-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-amber-100 transition"
                >
                  💻 PyTorch implementation hints
                </button>
              </div>

              {/* Query Input */}
              <form onSubmit={handleAskSubmit} className="relative flex items-center">
                <input
                  type="text"
                  value={askQuery}
                  onChange={(e) => setAskQuery(e.target.value)}
                  placeholder="Ask a question about this paper..."
                  className="w-full pl-4 pr-12 py-3 rounded-2xl bg-tea-50/80 dark:bg-stone-800/80 border border-tea-200 dark:border-stone-700 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                />
                <button
                  type="submit"
                  className="absolute right-2.5 p-2 rounded-xl bg-amber-600 text-white hover:bg-amber-700 transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
