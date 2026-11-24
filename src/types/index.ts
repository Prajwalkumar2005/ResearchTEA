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
  | 'Quick Sip'      // 3-min brief for busy devs
  | 'Steeped Deep'    // In-depth technical architecture
  | 'Green Tea'       // Fresh preprint / cutting-edge
  | 'Black Tea'       // High-impact foundational classic
  | 'Herbal Blend';   // Interdisciplinary / societal impact

export type SortOption = 
  | 'trending'
  | 'newest'
  | 'citations'
  | 'readingTimeAsc'
  | 'rating';

export type SupportedLanguage = 'en' | 'hi' | 'mr';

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
  domain: Domain;
  teaBlend: TeaBlend;
  readingTimeMinutes: number;
  citations: number;
  rating: number; // e.g. 4.9
  brewCount: number; // views/reads count
  isFeatured?: boolean;
  isPreprint?: boolean;
  doi?: string;
  arxivId?: string;
  url: string;
  abstract: string;
  summary: {
    en: string;
    hi: string;
    mr: string;
  };
  keyTakeaways: string[];
  flashcards: Flashcard[];
  tags: string[];
  practicalImpact: string;
}

export interface FilterState {
  searchQuery: string;
  domain: Domain;
  teaBlend: TeaBlend;
  language: SupportedLanguage | 'all';
  sortBy: SortOption;
  timeRange: 'all' | 'today' | 'week' | 'month' | 'year';
  bookmarkedOnly: boolean;
  viewMode: 'grid' | 'list';
}

export interface UserStats {
  streakDays: number;
  xpPoints: number;
  dailyGoal: number;
  papersReadToday: number;
  bookmarkedPaperIds: string[];
  preferredLanguage: SupportedLanguage;
}
