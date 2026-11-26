import type { ResearchPaper } from '../types';

export interface GroundedAnswer {
  text: string;
  sources: string[];
}

const STOP = new Set(
  'a an the is are was were be been of to in on for and or with by from this that these those it its how what why which who does do did can could should would about into than then their there they them as at paper model method'.split(
    ' ',
  ),
);

const tokens = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP.has(t));

interface Passage {
  text: string;
  source: string;
}

function passages(p: ResearchPaper): Passage[] {
  const out: Passage[] = [];
  p.abstract
    .split(/(?<=\.)\s+/)
    .forEach((s) => out.push({ text: s, source: 'Abstract' }));
  p.keyTakeaways.forEach((t, i) => out.push({ text: t, source: `Key takeaway ${i + 1}` }));
  p.flashcards.forEach((c) => out.push({ text: `${c.front} ${c.back}`, source: `Flashcard (${c.tag})` }));
  out.push({ text: p.summary.en, source: 'Summary' });
  if (p.practicalImpact) out.push({ text: p.practicalImpact, source: 'Practical impact' });
  return out;
}

/**
 * Answers a question using only the paper data we hold (abstract, summary,
 * takeaways, flashcards). It never invents facts: when nothing relevant is
 * found it says so. Swap this for a server-side LLM call when the backend exists.
 */
export function answerFromPaper(paper: ResearchPaper, question: string): GroundedAnswer {
  const q = question.toLowerCase();

  if (/\b(eli5|simple|simply|plain|beginner)\b/.test(q)) {
    return {
      text: `In plain words: ${paper.summary.en}`,
      sources: ['Summary'],
    };
  }

  if (/\b(why|matter|impact|use|useful|application|real[- ]world)\b/.test(q)) {
    return {
      text: paper.practicalImpact ? `${paper.practicalImpact} The core idea: ${paper.keyTakeaways[0]}` : `${paper.summary.en} ${paper.keyTakeaways[0] ?? ''}`.trim(),
      sources: ['Practical impact', 'Key takeaway 1'],
    };
  }

  if (/\b(limit|limitation|drawback|weakness|downside|fail)\w*/.test(q)) {
    const hits = passages(paper).filter((x) => /limit|cost|quadratic|memory|expensive|require/i.test(x.text));
    if (hits.length) {
      return {
        text: `ResearchTea's notes don't list formal limitations, but these points hint at trade-offs: ${hits
          .slice(0, 2)
          .map((h) => h.text)
          .join(' ')} Check the paper's discussion section for the authors' own list.`,
        sources: hits.slice(0, 2).map((h) => h.source),
      };
    }
    return {
      text: "ResearchTea's notes for this paper don't cover limitations. The authors' discussion section in the original paper is the reliable place to look.",
      sources: [],
    };
  }

  const qt = tokens(question);
  const scored = passages(paper)
    .map((x) => {
      const pt = new Set(tokens(x.text));
      const score = qt.reduce((s, t) => s + (pt.has(t) ? 1 : [...pt].some((w) => w.startsWith(t.slice(0, 5))) ? 0.5 : 0), 0);
      return { ...x, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (!scored.length) {
    return {
      text: `I couldn't find that in ResearchTea's notes for this paper. Try asking about: ${paper.tags
        .slice(0, 3)
        .join(', ')}. For anything deeper, open the original paper.`,
      sources: [],
    };
  }

  const top = scored.slice(0, 2);
  return { text: top.map((t) => t.text).join(' '), sources: [...new Set(top.map((t) => t.source))] };
}
