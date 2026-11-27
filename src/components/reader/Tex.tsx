import { memo, useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * LaTeX rendered with KaTeX. The HTML comes from KaTeX itself (which escapes
 * input and has `trust` off), never from the paper, so it is safe to insert.
 * The source is kept on data-tex so selections can be turned back into LaTeX.
 */
export const Tex = memo(function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: 'ignore', trust: false, output: 'html', maxExpand: 500 });
    } catch {
      return null;
    }
  }, [tex, display]);

  if (!html) return <code className="font-mono text-[0.9em]">{tex}</code>;
  return display ? (
    <div data-tex={tex} className="no-scrollbar overflow-x-auto overflow-y-hidden py-1" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span data-tex={tex} dangerouslySetInnerHTML={{ __html: html }} />
  );
});
