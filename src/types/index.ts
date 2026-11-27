export type Domain =
  | 'All'
  | 'Generative AI'
  | 'Large Language Models'
  | 'Computer Vision'
  | 'Robotics & Embodied'
  | 'Systems & Infra'
  | 'Quantum Computing'
  | 'Bio-AI & Health';

export type TeaBlend =
  | 'All'
  | 'Quick Sip' // 3-min brief for busy devs
  | 'Steeped Deep' // In-depth technical architecture
  | 'Green Tea' // Fresh preprint / cutting-edge
  | 'Black Tea' // High-impact foundational classic
  | 'Herbal Blend'; // Interdisciplinary / societal impact

export type SortOption = 'trending' | 'newest' | 'citations' | 'readingTimeAsc' | 'rating';

export type SupportedLanguage = 'en' | 'hi' | 'mr';

export type ThemePreference = 'light' | 'dark' | 'system';

export type ViewMode = 'grid' | 'list';

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  tag: string;
}

export interface ResearchPaper {
  id: string;
  title: string;
  authors: string[];
  primaryAffiliation: string;
  date: string;
  publishedIn: string;
  domain: Exclude<Domain, 'All'>;
  teaBlend: Exclude<TeaBlend, 'All'>;
  readingTimeMinutes: number;
  citations: number;
  rating: number;
  brewCount: number;
  isFeatured?: boolean;
  isPreprint?: boolean;
  doi?: string;
  arxivId?: string;
  url: string;
  abstract: string;
  summary: Record<SupportedLanguage, string>;
  keyTakeaways: string[];
  flashcards: Flashcard[];
  tags: string[];
  practicalImpact: string;
  /** Where the paper came from: hand-written classics or the AI-ranked live feed. */
  source: 'curated' | 'live';
  /** Community upvotes on Hugging Face Daily Papers (live papers only). */
  upvotes?: number;
  projectPage?: string;
  /** Sources this paper was found in (arXiv, Hugging Face, Semantic Scholar). */
  origins?: string[];
  /** How the ranking pipeline scored this paper. */
  ai?: PaperAI;
  /** Embedding of the title and abstract: 256 dimensions, int8, base64. */
  vec?: string;
}

/** Each signal is 0..1. `judge` is null when the LLM did not review the paper. */
export interface AISignals {
  community: number;
  recency: number;
  topic: number;
  judge: number | null;
}

export interface PaperAI {
  /** Final blended score, 0..100. */
  score: number;
  rank: number;
  signals: AISignals;
  /** LLM review, 1..10 each. Present only for reviewed papers. */
  novelty?: number;
  impact?: number;
  clarity?: number;
  /** One sentence from the LLM on why the paper matters. */
  verdict?: string;
}

export interface PipelineSource {
  name: string;
  url: string;
  fetched: number;
  ok: boolean;
  ms: number;
}

/** What the last feed build did, shown to readers as-is. */
export interface PipelineReport {
  builtAt: string;
  tookMs: number;
  sources: PipelineSource[];
  scanned: number;
  unique: number;
  embedded: number;
  reviewed: number;
  ranked: number;
  models: { chat: string | null; embed: string | null };
  weights: Record<keyof AISignals, number>;
}

export interface FeedResponse {
  papers: ResearchPaper[];
  pipeline: PipelineReport;
}

export type FeedTab = 'trending' | 'foryou' | 'latest' | 'classics';

export interface FilterState {
  feed: FeedTab;
  searchQuery: string;
  domain: Domain;
  bookmarkedOnly: boolean;
}

/** Spaced-repetition record for one flashcard. */
export interface CardReview {
  due: string; // ISO timestamp
  interval: number; // days
  ease: number;
  reps: number;
}

export type ReviewRating = 'again' | 'good' | 'easy';

/** A passage the reader highlighted in the paper reader, optionally with a note. */
export interface Highlight {
  id: string;
  blockId: string;
  section: string;
  text: string;
  note?: string;
  at: string;
}

export interface HistoryEntry {
  paperId: string;
  at: string; // ISO timestamp
}
