import type { ResearchPaper } from '../types';

export const paperLink = (p: ResearchPaper) => {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('paper', p.id);
  return url.toString();
};

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Native share sheet on supported devices, clipboard everywhere else. */
export async function sharePaper(p: ResearchPaper): Promise<'shared' | 'copied' | 'failed'> {
  const data = { title: p.title, text: `${p.title}, explained on ResearchTea`, url: paperLink(p) };
  if (navigator.share && navigator.canShare?.(data) && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share(data);
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'shared';
    }
  }
  return (await copyText(data.url)) ? 'copied' : 'failed';
}
