import type { Domain, SortOption, SupportedLanguage, TeaBlend } from '../types';

export const DOMAINS: Domain[] = [
  'All',
  'Generative AI',
  'Large Language Models',
  'Computer Vision',
  'Robotics & Embodied',
  'Systems & Infra',
  'Quantum Computing',
  'Bio-AI & Health',
];

export const BLENDS: { id: TeaBlend; label: string; desc: string }[] = [
  { id: 'All', label: 'Any depth', desc: 'Every paper' },
  { id: 'Quick Sip', label: 'Quick Sip', desc: 'Short briefs, 3 minutes or less' },
  { id: 'Green Tea', label: 'Green Tea', desc: 'Fresh preprints' },
  { id: 'Black Tea', label: 'Black Tea', desc: 'Foundational classics' },
  { id: 'Steeped Deep', label: 'Steeped Deep', desc: 'Deep technical dives' },
  { id: 'Herbal Blend', label: 'Herbal Blend', desc: 'Interdisciplinary and societal impact' },
];

export const blendMeta = (id: TeaBlend) => BLENDS.find((b) => b.id === id) ?? BLENDS[0];

export const SORTS: { id: SortOption; label: string }[] = [
  { id: 'trending', label: 'Trending' },
  { id: 'newest', label: 'Newest' },
  { id: 'citations', label: 'Most cited' },
  { id: 'rating', label: 'Top rated' },
  { id: 'readingTimeAsc', label: 'Quickest read' },
];

export const LANGUAGES: { id: SupportedLanguage; label: string; native: string }[] = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { id: 'mr', label: 'Marathi', native: 'मराठी' },
];

export const FOUNDING_TOTAL = 50;
export const FOUNDING_CLAIMED_BASELINE = 31;

/**
 * The summary in the reader's language, or English when that translation
 * doesn't exist yet (live papers are English-only until the AI backend).
 */
export function summaryIn(paper: { summary: Record<SupportedLanguage, string> }, lang: SupportedLanguage) {
  const text = paper.summary[lang];
  return text ? { text, lang, translated: true } : { text: paper.summary.en, lang: 'en' as SupportedLanguage, translated: lang === 'en' };
}
