/** Local calendar day as YYYY-MM-DD. */
export const dayKey = (d: Date = new Date()): string => d.toLocaleDateString('en-CA');

export const daysBetween = (fromKey: string, toKey: string): number => {
  const a = new Date(`${fromKey}T00:00:00`);
  const b = new Date(`${toKey}T00:00:00`);
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
};

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

export const timeAgo = (iso: string): string => {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['week', 604_800],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ];
  for (const [unit, secs] of units) {
    if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit);
  }
  return 'just now';
};

const dateFmt = new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: 'numeric' });
export const formatDate = (iso: string): string => dateFmt.format(new Date(iso));

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
export const compactNumber = (n: number): string => compact.format(n);
