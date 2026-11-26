import { ChevronDown, ChevronRight } from 'lucide-react';
import { usePapers } from '../state/papers';
import { timeAgo } from '../lib/date';
import type { AISignals } from '../types';

export const SIGNAL_LABEL: Record<keyof AISignals, string> = {
  judge: 'AI review',
  community: 'Community',
  recency: 'Freshness',
  topic: 'Topic fit',
};

/**
 * One slim row showing what the ranking pipeline did on its last run, with the
 * scoring details one click away. Every number comes from the pipeline report.
 */
export function PipelinePanel() {
  const { pipeline, status } = usePapers();
  if (!pipeline) {
    if (status !== 'ready') return null;
    return (
      <section className="border-b border-line">
        <p className="mx-auto max-w-7xl px-5 py-4 text-sm text-muted sm:px-8">AI ranking is offline right now, so papers are sorted by upvotes.</p>
      </section>
    );
  }

  const steps = [
    { value: pipeline.scanned, label: 'scanned' },
    { value: pipeline.unique, label: 'unique' },
    { value: pipeline.embedded, label: 'embedded' },
    { value: pipeline.reviewed, label: 'AI-reviewed' },
  ];
  const weights = (Object.entries(pipeline.weights) as [keyof AISignals, number][]).sort((a, b) => b[1] - a[1]);

  return (
    <section aria-labelledby="pipeline-heading" className="border-b border-line">
      <details className="group mx-auto max-w-7xl px-5 py-5 sm:px-8">
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-8 gap-y-3 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0">
            <span id="pipeline-heading" className="block font-serif text-lg leading-tight font-medium">
              How today’s feed was brewed
            </span>
            <span className="text-[13px] text-faint">Updated {timeAgo(pipeline.builtAt)}</span>
          </span>

          <ol className="grid w-full grid-cols-4 items-center gap-2 sm:flex sm:w-auto sm:gap-3">
            {steps.map((s, i) => (
              <li key={s.label} className="flex items-center gap-3">
                {i > 0 && <ChevronRight className="hidden size-4 text-line-strong sm:block" aria-hidden />}
                <span>
                  <span className="block font-serif text-2xl leading-none font-medium tabular-nums">{s.value}</span>
                  <span className="mt-1 block text-xs text-muted">{s.label}</span>
                </span>
              </li>
            ))}
          </ol>

          <span className="ml-auto flex items-center gap-1 text-[13px] text-muted group-hover:text-ink">
            How it works <ChevronDown className="size-4 transition group-open:rotate-180" />
          </span>
        </summary>

        <div className="mt-5 grid gap-6 border-t border-line pt-5 text-sm sm:grid-cols-2">
          <div>
            <p className="font-medium">Score</p>
            <dl className="mt-3 space-y-2">
              {weights.map(([key, w]) => (
                <div key={key} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3 text-[13px]">
                  <dt className="text-muted">{SIGNAL_LABEL[key]}</dt>
                  <dd className="h-1.5 overflow-hidden rounded-full bg-sunken">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${w * 100}%` }} />
                  </dd>
                  <dd className="text-right text-muted tabular-nums">{Math.round(w * 100)}%</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[13px] text-faint">Similar papers are spread out so one topic doesn’t fill the top.</p>
          </div>
          <div>
            <p className="font-medium">Sources and models</p>
            <ul className="mt-3 space-y-1.5 text-[13px] text-muted">
              {pipeline.sources.map((s) => (
                <li key={s.name}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-ink">
                    <span className={`size-1.5 rounded-full ${s.ok ? 'bg-accent' : 'bg-danger'}`} aria-hidden />
                    {s.name}
                    <span className="sr-only">{s.ok ? 'responded' : 'did not respond'}</span>
                  </a>
                </li>
              ))}
              {pipeline.models.embed && <li>Embeddings: {pipeline.models.embed}</li>}
              {pipeline.models.chat && <li>Reviewer: {pipeline.models.chat}</li>}
            </ul>
          </div>
        </div>
      </details>
    </section>
  );
}
