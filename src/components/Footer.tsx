import { Heart } from 'lucide-react';
import { Logo } from './Logo';

const DEVELOPER = {
  name: 'Prajwalkumar Methe',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/prajwalkumarmethe/' },
    { label: 'GitHub', href: 'https://github.com/Prajwalkumar2005' },
    { label: 'Instagram', href: 'https://www.instagram.com/hello_prjwlkumar/' },
  ],
};

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line pb-24 md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">Stay curious. Stay relevant. One platform for every important discovery.</p>
        </div>
        <div className="space-y-2 text-sm leading-relaxed text-muted md:col-span-4">
          <p>Papers come from arXiv and Hugging Face Daily Papers, citation counts from Semantic Scholar, and Tech Tea from Hacker News. Every paper links to its original.</p>
          <p>Ranking, summaries and answers are produced by Google Gemini and labelled as AI. Preprints are marked as not yet peer reviewed.</p>
        </div>
        <div className="text-sm md:col-span-3 md:text-right">
          <p className="text-muted">Designed and developed by</p>
          <a href={DEVELOPER.links[0].href} target="_blank" rel="noreferrer" className="link-draw mt-1 inline-block font-serif text-lg font-medium text-ink">
            {DEVELOPER.name}
          </a>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 md:justify-end">
            {DEVELOPER.links.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noreferrer" className="link-draw text-muted hover:text-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="https://github.com/Prajwalkumar2005/ResearchTEA" target="_blank" rel="noreferrer" className="link-draw mt-4 inline-block text-muted hover:text-ink">
            Source on GitHub
          </a>
        </div>
      </div>
      <div className="border-t border-line">
        {/* Left-aligned so the floating assistant button never covers the credit. */}
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-5 text-xs text-faint sm:px-8">
          <p>© {new Date().getFullYear()} ResearchTea</p>
          <p className="flex items-center gap-1.5">
            Made with <Heart className="size-3.5 fill-flame text-flame" aria-label="love" /> by{' '}
            <a href={DEVELOPER.links[0].href} target="_blank" rel="noreferrer" className="text-muted underline-offset-4 hover:text-ink hover:underline">
              {DEVELOPER.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
