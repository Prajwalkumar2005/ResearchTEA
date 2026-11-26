import { Logo } from './Logo';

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
          <a href="https://github.com/Prajwalkumar2005/ResearchTEA" target="_blank" rel="noreferrer" className="link-draw text-ink">
            Source on GitHub
          </a>
          <p className="mt-2 hidden text-muted md:block">
            Press <kbd className="font-mono text-xs">/</kbd> to search
          </p>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-5 py-5 text-xs text-faint sm:px-8">© {new Date().getFullYear()} ResearchTea</p>
      </div>
    </footer>
  );
}
