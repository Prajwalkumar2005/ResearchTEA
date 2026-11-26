import type { ResearchPaper } from '../types';

export type CitationStyle = 'apa' | 'mla' | 'bibtex';

const lastFirst = (name: string): { last: string; initials: string; first: string } => {
  const parts = name.trim().split(/\s+/);
  const last = parts.pop() ?? name;
  const initials = parts.map((p) => `${p[0]}.`).join(' ');
  return { last, initials, first: parts.join(' ') };
};

const isPerson = (name: string) => !/team|lab|ai$|inc|corp|group/i.test(name);

export function cite(paper: ResearchPaper, style: CitationStyle): string {
  const year = new Date(paper.date).getFullYear();
  const people = paper.authors.filter(isPerson);
  const authors = people.length ? people : paper.authors;
  const link = paper.doi ? `https://doi.org/${paper.doi}` : paper.url;

  if (style === 'apa') {
    const list = authors.slice(0, 7).map((a) => {
      const { last, initials } = lastFirst(a);
      return initials ? `${last}, ${initials}` : last;
    });
    const joined =
      list.length > 1 ? `${list.slice(0, -1).join(', ')}, & ${list[list.length - 1]}` : list[0];
    return `${joined}${authors.length > 7 ? ', et al.' : ''} (${year}). ${paper.title}. ${paper.publishedIn}. ${link}`;
  }

  if (style === 'mla') {
    const first = lastFirst(authors[0]);
    const lead = first.first ? `${first.last}, ${first.first}` : first.last;
    const etal = authors.length > 2 ? ', et al.' : authors.length === 2 ? `, and ${authors[1]}` : '';
    return `${lead}${etal}. "${paper.title}." ${paper.publishedIn}, ${year}, ${link}.`;
  }

  const key = `${lastFirst(authors[0]).last.toLowerCase().replace(/[^a-z]/g, '')}${year}${paper.title
    .split(/\s+/)[0]
    .toLowerCase()
    .replace(/[^a-z]/g, '')}`;
  const lines = [
    `@${paper.arxivId ? 'misc' : 'article'}{${key},`,
    `  title  = {${paper.title}},`,
    `  author = {${authors.join(' and ')}},`,
    `  year   = {${year}},`,
    paper.arxivId ? `  eprint = {${paper.arxivId}},\n  archivePrefix = {arXiv},` : `  journal = {${paper.publishedIn}},`,
    paper.doi ? `  doi    = {${paper.doi}},` : null,
    `  url    = {${paper.url}}`,
    '}',
  ];
  return lines.filter(Boolean).join('\n');
}
