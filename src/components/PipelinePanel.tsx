import { usePapers } from '../state/papers';
import { timeAgo } from '../lib/date';
import type { AISignals } from '../types';

const SIGNAL_LABEL: Record<keyof AISignals, string> = {
  judge: 'AI review',
  community: 'Community',
  recency: 'Freshness',
  topic: 'Topic fit',
};

/**
 * Shows what the ranking pipeline actually did on its last run. Every number
 * here comes from the pipeline report, so it stays honest when a stage is skipped.
 */
export function PipelinePanel() {
  const { pipeline, status } = usePapers();
  if (!pipeline) {
    if (status !== 'ready') return null;
    return (
      <section className="border-b border-line">
        <p className="mx-auto max-w-7xl px-5 py-5 text-sm text-muted sm:px-8">
          The AI ranking service is offline, so today’s papers are shown as Hugging Face lists them. Ranking, search by meaning and the assistant return when it is back.
        </p>
      </section>
    );
  }

  const steps = [
    { value: pipeline.scanned, label: 'papers scanned', detail: pipeline.sources.filter((s) => s.ok && s.name !== 'Semantic Scholar').map((s) => s.name.replace(' Daily Papers', '')).join(' and ') },
    { value: pipeline.unique, label: 'after merging duplicates', detail: 'matched by arXiv id' },
    { value: pipeline.embedded, label: 'embedded and classified', detail: pipeline.models.embed ?? 'embeddings unavailable, keyword rules used' },
    { value: pipeline.reviewed, label: 'reviewed by the LLM', detail: pipeline.models.chat ?? 'review skipped this run' },
  ];
  const weights = (Object.entries(pipeline.weights) as [keyof AISignals, number][]).sort((a, b) => b[1] - a[1]);

  return (
    <section aria-labelledby="pipeline-heading" className="border-b border-line bg-surface/60">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 id="pipeline-heading" className="font-serif text-2xl font-medium">
            How today’s feed was brewed
          </h2>
          <p className="text-sm text-muted">
            Last run {timeAgo(pipeline.builtAt)}, in {(pipeline.tookMs / 1000).toFixed(1)}s
          </p>
        </div>

        <ol className="mt-6 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.label} className="bg-surface p-5">
              <p className="font-mono text-xs text-faint">0{i + 1}</p>
              <p className="mt-2 font-serif text-4xl leading-none font-medium tabular-nums">{s.value}</p>
              <p className="mt-2 text-sm text-ink">{s.label}</p>
              <p className="mt-0.5 truncate text-[13px] text-muted" title={s.detail}>
                {s.detail}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted">
          <span>
            Final score:{' '}
            {weights.map(([key, w], i) => (
              <span key={key}>
                {i > 0 && ' + '}
                <span className="text-ink tabular-nums">{Math.round(w * 100)}%</span> {key === 'judge' ? 'AI review' : SIGNAL_LABEL[key].toLowerCase()}
              </span>
            ))}
            , then re-ordered so similar papers don’t crowd the top.
          </span>
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            {pipeline.sources.map((s) => (
              <a key={s.name} href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-ink">
                <span className={`size-1.5 rounded-full ${s.ok ? 'bg-accent' : 'bg-danger'}`} aria-hidden />
                {s.name}
                <span className="sr-only">{s.ok ? 'responded' : 'did not respond'}</span>
              </a>
            ))}
          </span>
        </div>
      </div>
    </section>
  );
}

export { SIGNAL_LABEL };
