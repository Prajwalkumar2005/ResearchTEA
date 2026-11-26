import type { CSSProperties } from 'react';
import { Atom, Bot, Cpu, Dna, LayoutGrid, MessageSquareText, ScanEye, WandSparkles, type LucideIcon } from 'lucide-react';
import type { Domain } from '../types';

/** Short label, icon and colour for each research area, so categories read at a glance. */
export const DOMAIN_META: Record<Domain, { short: string; icon: LucideIcon; hue: number }> = {
  All: { short: 'All', icon: LayoutGrid, hue: 160 },
  'Large Language Models': { short: 'LLMs', icon: MessageSquareText, hue: 255 },
  'Generative AI': { short: 'Generative AI', icon: WandSparkles, hue: 320 },
  'Computer Vision': { short: 'Vision', icon: ScanEye, hue: 215 },
  'Robotics & Embodied': { short: 'Robotics', icon: Bot, hue: 50 },
  'Systems & Infra': { short: 'Systems', icon: Cpu, hue: 95 },
  'Quantum Computing': { short: 'Quantum', icon: Atom, hue: 285 },
  'Bio-AI & Health': { short: 'Bio & Health', icon: Dna, hue: 150 },
};

export const hueStyle = (domain: Domain) => ({ '--hue': DOMAIN_META[domain].hue }) as CSSProperties;

/** A tinted pill with the area's icon and short name. The full name is the tooltip. */
export function DomainChip({ domain }: { domain: Exclude<Domain, 'All'> }) {
  const meta = DOMAIN_META[domain];
  return (
    <span className="domain-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-none font-medium" style={hueStyle(domain)} title={domain}>
      <meta.icon className="size-3.5" aria-hidden />
      {meta.short}
    </span>
  );
}
