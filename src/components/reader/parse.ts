/**
 * Turns the slimmed arXiv HTML from /api/paper into structured blocks.
 *
 * Only text, LaTeX sources and image URLs are taken from the document; none of
 * its markup is inserted into the page, so the reader renders it with its own
 * components and stays safe from whatever the HTML contains.
 */
export type Run = { t: 'text'; v: string } | { t: 'math'; tex: string };

interface Base {
  id: string;
  /** Id of the heading this block belongs to. */
  section: string;
}

export type Block =
  | (Base & { kind: 'heading'; level: 2 | 3 | 4; number: string; runs: Run[] })
  | (Base & { kind: 'para'; runs: Run[] })
  | (Base & { kind: 'equation'; tex: string; tag: string })
  | (Base & { kind: 'figure'; label: string; images: { src: string; alt: string }[]; caption: Run[] })
  | (Base & { kind: 'table'; label: string; caption: Run[]; rows: Run[][][] })
  | (Base & { kind: 'list'; ordered: boolean; items: Run[][] })
  | (Base & { kind: 'code'; text: string });

export interface ParsedPaper {
  blocks: Block[];
  sections: { id: string; level: number; number: string; title: string }[];
}

const SKIP = /\b(ltx_note|ltx_authors|ltx_dates|ltx_page_navbar|ltx_TOC|ltx_bibliography|ltx_role_footnote|ltx_ERROR)\b/;

const squash = (s: string) => s.replace(/\s+/g, ' ');

/** Inline content: text and math, everything else flattened. */
function runsOf(node: Node, out: Run[] = [], skipTags = true): Run[] {
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      const v = squash(child.textContent ?? '');
      if (v) out.push({ t: 'text', v });
      return;
    }
    if (!(child instanceof Element)) return;
    const cls = child.getAttribute('class') ?? '';
    if (SKIP.test(cls)) return;
    if (skipTags && /\bltx_tag\b/.test(cls)) return;
    if (child.tagName === 'RT-MATH') {
      const tex = child.getAttribute('data-tex') ?? '';
      if (tex) out.push({ t: 'math', tex });
      return;
    }
    if (child.tagName === 'BR') {
      out.push({ t: 'text', v: ' ' });
      return;
    }
    runsOf(child, out, skipTags);
  });
  return out;
}

/** Merges neighbouring text runs and trims the ends. */
function tidy(runs: Run[]): Run[] {
  const out: Run[] = [];
  for (const r of runs) {
    const last = out[out.length - 1];
    if (r.t === 'text' && last?.t === 'text') last.v = squash(last.v + r.v);
    else out.push(r.t === 'text' ? { ...r } : r);
  }
  if (out[0]?.t === 'text') out[0].v = out[0].v.trimStart();
  const end = out[out.length - 1];
  if (end?.t === 'text') end.v = end.v.trimEnd();
  return out.filter((r) => r.t === 'math' || r.v);
}

export const plainText = (runs: Run[]) => runs.map((r) => (r.t === 'text' ? r.v : ` $${r.tex}$ `)).join('').replace(/\s+/g, ' ').trim();

export function blockText(b: Block): string {
  switch (b.kind) {
    case 'heading':
    case 'para':
      return plainText(b.runs);
    case 'equation':
      return `$$${b.tex}$$`;
    case 'figure':
    case 'table':
      return `${b.label}: ${plainText(b.caption)}`;
    case 'list':
      return b.items.map((i) => `- ${plainText(i)}`).join('\n');
    case 'code':
      return b.text;
  }
}

/** `abstract` is used when the HTML has no recognisable abstract (custom templates hide it in front matter). */
export function parsePaper(html: string, base: string, abstract = ''): ParsedPaper {
  let parsed = parseWith(html, base, true);
  // A paper with no headings at all keeps everything rather than losing its text.
  if (!parsed.sections.length) parsed = parseWith(html, base, false);
  const hasAbstract = parsed.sections.some((s) => /^abstract$/i.test(s.title.trim()));
  if (!hasAbstract && abstract.trim().length > 40) {
    const head: Block = { id: 'abs-h', section: 'abs-h', kind: 'heading', level: 2, number: '', runs: [{ t: 'text', v: 'Abstract' }] };
    const body: Block = { id: 'abs-p', section: 'abs-h', kind: 'para', runs: [{ t: 'text', v: abstract.trim() }] };
    parsed = { blocks: [head, body, ...parsed.blocks], sections: [{ id: 'abs-h', level: 2, number: '', title: 'Abstract' }, ...parsed.sections] };
  }
  return parsed;
}

/**
 * skipFrontMatter drops what comes before the first heading: logos, author notes
 * and contribution lines that arXiv often cannot convert cleanly. The reader shows
 * the title and authors itself.
 */
function parseWith(html: string, base: string, skipFrontMatter: boolean): ParsedPaper {
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${html}</body>`, 'text/html');
  const root = doc.querySelector('article') ?? doc.body;
  const blocks: Block[] = [];
  const sections: ParsedPaper['sections'] = [];
  let section = 'top';
  let n = 0;
  let abstractDone = false;
  const nextId = () => `b${n++}`;
  const inFront = () => skipFrontMatter && section === 'top';

  const heading = (level: 2 | 3 | 4, el: Element, fallback = '') => {
    const number = squash(el.querySelector('.ltx_tag')?.textContent ?? '').trim().replace(/\.$/, '');
    const runs = tidy(runsOf(el));
    const title = plainText(runs) || fallback;
    if (!title) return;
    const id = nextId();
    section = id;
    blocks.push({ id, section: id, kind: 'heading', level, number, runs: runs.length ? runs : [{ t: 'text', v: title }] });
    sections.push({ id, level, number, title });
  };

  const para = (el: Element) => {
    if (inFront()) return;
    const runs = tidy(runsOf(el));
    if (runs.length && plainText(runs).length > 1) blocks.push({ id: nextId(), section, kind: 'para', runs });
  };

  const equation = (table: Element) => {
    if (inFront()) return;
    const rows = [...table.querySelectorAll('tr')]
      .map((tr) => [...tr.querySelectorAll('rt-math')].map((m) => m.getAttribute('data-tex') ?? '').filter(Boolean).join(' '))
      .filter(Boolean);
    if (!rows.length) return;
    const tag = [...table.querySelectorAll('.ltx_tag_equation')].map((t) => squash(t.textContent ?? '').trim()).join(' ');
    const tex = rows.length > 1 ? `\\begin{gathered}${rows.join(' \\\\ ')}\\end{gathered}` : rows[0];
    blocks.push({ id: nextId(), section, kind: 'equation', tex, tag });
  };

  const caption = (el: Element) => {
    const cap = el.querySelector(':scope > figcaption, :scope > .ltx_caption') ?? el.querySelector('figcaption');
    const label = squash(cap?.querySelector('.ltx_tag')?.textContent ?? '').trim().replace(/[:.]\s*$/, '');
    return { label, caption: cap ? tidy(runsOf(cap)) : [] };
  };

  const figure = (el: Element) => {
    if (inFront()) return;
    if (el.querySelector('table.ltx_tabular') && !el.querySelector('img')) return table(el);
    const images = [...el.querySelectorAll('img')]
      .map((img) => {
        try {
          return { src: new URL(img.getAttribute('src') ?? '', base).href, alt: img.getAttribute('alt') ?? '' };
        } catch {
          return null;
        }
      })
      .filter((x): x is { src: string; alt: string } => !!x?.src && /^https:\/\//.test(x.src));
    const { label, caption: cap } = caption(el);
    if (images.length || cap.length) blocks.push({ id: nextId(), section, kind: 'figure', label: label || 'Figure', images, caption: cap });
  };

  const table = (el: Element) => {
    if (inFront()) return;
    const { label, caption: cap } = caption(el);
    const rows = [...el.querySelectorAll('table.ltx_tabular tr')]
      .slice(0, 40)
      .map((tr) => [...tr.querySelectorAll('td, th')].slice(0, 12).map((td) => tidy(runsOf(td, [], false))));
    if (rows.length || cap.length) blocks.push({ id: nextId(), section, kind: 'table', label: label || 'Table', caption: cap, rows });
  };

  const list = (el: Element) => {
    if (inFront()) return;
    const items = [...el.querySelectorAll(':scope > li')].map((li) => tidy(runsOf(li))).filter((r) => r.length);
    if (items.length) blocks.push({ id: nextId(), section, kind: 'list', ordered: el.tagName === 'OL', items });
  };

  const walk = (el: Element) => {
    for (const child of el.children) {
      const cls = child.getAttribute('class') ?? '';
      const tag = child.tagName;
      if (SKIP.test(cls) || /\bltx_title_document\b/.test(cls)) continue;

      if (/\bltx_abstract\b/.test(cls)) {
        // Some papers carry the abstract twice; keep the first one that has text.
        const paras = [...child.querySelectorAll('p')].filter((p) => (p.textContent ?? '').trim().length > 20);
        if (abstractDone || !paras.length) continue;
        abstractDone = true;
        heading(2, child.querySelector('.ltx_title') ?? child, 'Abstract');
        for (const p of paras) para(p);
      } else if (tag === 'SECTION') {
        const h = child.querySelector(':scope > .ltx_title, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6');
        if (h) {
          const lvl = /\bltx_(sub)?section\b/.test(cls) ? (/\bltx_subsection\b/.test(cls) ? 3 : 2) : 4;
          heading(lvl as 2 | 3 | 4, h);
        }
        walk(child);
      } else if (/^H[1-6]$/.test(tag)) {
        // Section titles are handled with their section; stray headings are kept.
        if (!child.parentElement || child.parentElement.tagName !== 'SECTION') heading(4, child);
      } else if (tag === 'P') {
        para(child);
      } else if (tag === 'TABLE' && /\bltx_equation/.test(cls)) {
        equation(child);
      } else if (tag === 'FIGURE' && /\bltx_table\b/.test(cls)) {
        table(child);
      } else if (tag === 'FIGURE') {
        figure(child);
      } else if (tag === 'UL' || tag === 'OL') {
        list(child);
      } else if (/\bltx_listing\b/.test(cls)) {
        if (inFront()) continue;
        const text = [...child.querySelectorAll('.ltx_listingline')].map((l) => l.textContent ?? '').join('\n').trim();
        if (text) blocks.push({ id: nextId(), section, kind: 'code', text });
      } else if (tag === 'RT-MATH' && child.getAttribute('data-display') === 'block') {
        blocks.push({ id: nextId(), section, kind: 'equation', tex: child.getAttribute('data-tex') ?? '', tag: '' });
      } else if (child.children.length) {
        walk(child);
      }
    }
  };

  walk(root);
  return { blocks, sections };
}

/** The text of a block's section, centred on that block, for grounding explanations. */
export function contextFor(paper: ParsedPaper, blockId: string, max = 5000): { section: string; context: string } {
  const at = paper.blocks.findIndex((b) => b.id === blockId);
  if (at < 0) return { section: '', context: '' };
  const sectionId = paper.blocks[at].section;
  const head = paper.blocks.find((b) => b.id === sectionId);
  const section = head?.kind === 'heading' ? plainText(head.runs) : '';
  const inSection = paper.blocks.filter((b) => b.section === sectionId && b.kind !== 'heading');
  const pos = Math.max(0, inSection.findIndex((b) => b.id === blockId));
  // Grow outwards from the block until the budget is used.
  const picked = new Set([pos]);
  let size = blockText(inSection[pos] ?? paper.blocks[at]).length;
  for (let d = 1; size < max && (pos - d >= 0 || pos + d < inSection.length); d++) {
    for (const i of [pos - d, pos + d]) {
      if (i < 0 || i >= inSection.length) continue;
      const len = blockText(inSection[i]).length;
      if (size + len > max) continue;
      picked.add(i);
      size += len;
    }
  }
  const context = [...picked]
    .sort((a, b) => a - b)
    .map((i) => blockText(inSection[i]))
    .join('\n\n');
  return { section, context };
}

/** All text of one section (for "explain this section"). */
export function sectionText(paper: ParsedPaper, sectionId: string, max = 6000): string {
  return paper.blocks
    .filter((b) => b.section === sectionId && b.kind !== 'heading')
    .map(blockText)
    .join('\n\n')
    .slice(0, max);
}
