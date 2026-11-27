import { Fragment, memo, type ReactNode } from 'react';
import { Sparkles } from 'lucide-react';
import { Tex } from './Tex';
import type { Block, ParsedPaper, Run } from './parse';
import type { Highlight } from '../../types';

export type BlockAction = { kind: 'section'; sectionId: string } | { kind: 'equation' | 'figure'; block: Block };

interface ArticleProps {
  paper: ParsedPaper;
  highlights: Map<string, Highlight[]>;
  terms: Map<string, string[]>;
  onTerm: (term: string, blockId: string) => void;
  onAction: (a: BlockAction) => void;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Text with the reader's highlights and the paper's key terms marked. Each is marked once per block. */
function Inline({ runs, marks = [], terms = [], blockId, onTerm }: { runs: Run[]; marks?: Highlight[]; terms?: string[]; blockId: string; onTerm?: ArticleProps['onTerm'] }) {
  const used = new Set<string>();

  const segment = (text: string, base: number): ReactNode[] => {
    const out: ReactNode[] = [];
    let rest = text;
    let k = 0;
    while (rest) {
      let best: { idx: number; len: number; key: string; node: (piece: string) => ReactNode } | null = null;
      for (const h of marks) {
        if (used.has(h.id) || h.text.length < 2) continue;
        const idx = rest.indexOf(h.text);
        if (idx >= 0 && (!best || idx < best.idx))
          best = {
            idx,
            len: h.text.length,
            key: h.id,
            node: (piece) => (
              <mark key={`${base}-${k++}`} className="rounded-[3px] bg-[color-mix(in_oklab,var(--accent)_22%,transparent)] px-0.5 text-inherit" title={h.note ? 'Has a note' : 'Highlighted'}>
                {piece}
              </mark>
            ),
          };
      }
      for (const t of terms) {
        if (used.has(`t:${t}`)) continue;
        const m = new RegExp(`(?<![\\w-])${escapeRe(t)}(?![\\w-])`, 'i').exec(rest);
        if (m && (!best || m.index < best.idx))
          best = {
            idx: m.index,
            len: m[0].length,
            key: `t:${t}`,
            node: (piece) => (
              <button
                key={`${base}-${k++}`}
                type="button"
                onClick={() => onTerm?.(t, blockId)}
                className="cursor-help underline decoration-faint decoration-dotted underline-offset-4 hover:decoration-accent hover:text-accent-text"
                title={`What is "${t}"?`}
              >
                {piece}
              </button>
            ),
          };
      }
      if (!best) {
        out.push(rest);
        break;
      }
      if (best.idx > 0) out.push(rest.slice(0, best.idx));
      out.push(best.node(rest.slice(best.idx, best.idx + best.len)));
      used.add(best.key);
      rest = rest.slice(best.idx + best.len);
    }
    return out;
  };

  return (
    <>
      {runs.map((r, i) => (r.t === 'math' ? <Tex key={i} tex={r.tex} /> : <Fragment key={i}>{segment(r.v, i)}</Fragment>))}
    </>
  );
}

const actionBtn =
  'inline-flex items-center gap-1 rounded-md px-2 py-1 font-sans text-xs text-muted opacity-0 transition hover:bg-sunken hover:text-ink focus-visible:opacity-100 group-hover:opacity-100 [@media(pointer:coarse)]:opacity-100';

export const Article = memo(function Article({ paper, highlights, terms, onTerm, onAction }: ArticleProps) {
  return (
    <>
      {paper.blocks.map((b) => {
        const marks = highlights.get(b.id);
        const t = terms.get(b.id);
        switch (b.kind) {
          case 'heading': {
            const H = (b.level === 2 ? 'h2' : b.level === 3 ? 'h3' : 'h4') as 'h2';
            return (
              <div key={b.id} className={`group flex items-baseline justify-between gap-4 ${b.level === 2 ? 'mt-14 mb-4' : b.level === 3 ? 'mt-10 mb-3' : 'mt-7 mb-2'}`}>
                <H
                  id={b.id}
                  data-block={b.id}
                  data-heading
                  className={`scroll-mt-6 font-serif font-medium text-balance ${b.level === 2 ? 'text-[1.6em] leading-tight' : b.level === 3 ? 'text-[1.25em] leading-snug' : 'text-[1.05em]'}`}
                >
                  {b.number && <span className="mr-3 font-sans text-[0.7em] text-faint tabular-nums">{b.number}</span>}
                  <Inline runs={b.runs} blockId={b.id} />
                </H>
                <button type="button" onClick={() => onAction({ kind: 'section', sectionId: b.id })} className={`${actionBtn} shrink-0`}>
                  <Sparkles className="size-3.5" /> Explain section
                </button>
              </div>
            );
          }
          case 'para':
            return (
              <p key={b.id} data-block={b.id} className="my-[0.9em] text-pretty">
                <Inline runs={b.runs} marks={marks} terms={t} blockId={b.id} onTerm={onTerm} />
              </p>
            );
          case 'equation':
            return (
              <div key={b.id} data-block={b.id} className="group relative my-6 rounded-lg px-2 py-1 transition hover:bg-sunken/60">
                <div className="flex items-center gap-4">
                  <div className="min-w-0 flex-1">
                    <Tex tex={b.tex} display />
                  </div>
                  {b.tag && <span className="shrink-0 font-sans text-sm text-faint tabular-nums">{b.tag}</span>}
                </div>
                <div className="flex justify-end">
                  <button type="button" onClick={() => onAction({ kind: 'equation', block: b })} className={actionBtn}>
                    <Sparkles className="size-3.5" /> Explain equation
                  </button>
                </div>
              </div>
            );
          case 'figure':
            return (
              <figure key={b.id} data-block={b.id} className="group my-8">
                {b.images.length > 0 && (
                  <div className={`grid gap-3 rounded-lg border border-line bg-white p-3 ${b.images.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                    {b.images.map((img) => (
                      <img key={img.src} src={img.src} alt={plainCaption(b) || img.alt} loading="lazy" decoding="async" className="mx-auto max-h-[28rem] w-auto max-w-full object-contain" />
                    ))}
                  </div>
                )}
                <figcaption className="mt-3 font-sans text-[0.82em] leading-relaxed text-muted">
                  <span className="font-medium text-ink">{b.label}.</span> <Inline runs={b.caption} marks={marks} blockId={b.id} />
                </figcaption>
                <div className="mt-1 flex justify-end">
                  <button type="button" onClick={() => onAction({ kind: 'figure', block: b })} className={actionBtn}>
                    <Sparkles className="size-3.5" /> Explain figure
                  </button>
                </div>
              </figure>
            );
          case 'table':
            return (
              <figure key={b.id} data-block={b.id} className="group my-8">
                <figcaption className="mb-3 font-sans text-[0.82em] leading-relaxed text-muted">
                  <span className="font-medium text-ink">{b.label}.</span> <Inline runs={b.caption} marks={marks} blockId={b.id} />
                </figcaption>
                {b.rows.length > 0 && (
                  <div className="scroll-thin overflow-x-auto rounded-lg border border-line">
                    <table className="w-full border-collapse font-sans text-[0.8em] tabular-nums">
                      <tbody>
                        {b.rows.map((row, i) => (
                          <tr key={i} className={i === 0 ? 'bg-sunken font-medium' : 'border-t border-line'}>
                            {row.map((cell, j) => (
                              <td key={j} className="px-3 py-1.5 whitespace-nowrap">
                                <Inline runs={cell} blockId={b.id} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </figure>
            );
          case 'list': {
            const L = b.ordered ? 'ol' : 'ul';
            return (
              <L key={b.id} data-block={b.id} className={`my-[0.9em] space-y-2 pl-6 ${b.ordered ? 'list-decimal' : 'list-disc'} marker:text-faint`}>
                {b.items.map((item, i) => (
                  <li key={i} className="text-pretty">
                    <Inline runs={item} marks={marks} terms={i === 0 ? t : undefined} blockId={b.id} onTerm={onTerm} />
                  </li>
                ))}
              </L>
            );
          }
          case 'code':
            return (
              <pre key={b.id} data-block={b.id} className="scroll-thin my-6 overflow-x-auto rounded-lg border border-line bg-sunken p-4 font-mono text-[0.75em] leading-relaxed">
                {b.text}
              </pre>
            );
        }
      })}
    </>
  );
});

const plainCaption = (b: Extract<Block, { kind: 'figure' }>) =>
  b.caption
    .map((r) => (r.t === 'text' ? r.v : ''))
    .join('')
    .slice(0, 200);
