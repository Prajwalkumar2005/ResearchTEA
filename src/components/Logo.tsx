export function LogoMark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden>
      <rect width="28" height="28" rx="7" className="fill-accent" />
      <path d="M8 20c0-7.5 4.8-12 12-12 0 7.2-4.5 12-12 12Z" className="fill-accent-ink" opacity="0.95" />
      <path d="M8 20 15.5 12.5" className="stroke-accent" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-serif text-[1.35rem] leading-none font-semibold">ResearchTea</span>
    </span>
  );
}
