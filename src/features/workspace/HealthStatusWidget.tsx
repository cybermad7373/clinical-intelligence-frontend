import { RotateCw, Server } from 'lucide-react';
import { ApiError } from '@/services/api/client';
import { useHealthStatus, type HealthPhase } from '@/features/workspace/useHealthStatus';

interface PhaseMeta {
  label: string;
  description: string;
  pill: string;
  dot: string;
}

const PHASE_META: Record<HealthPhase, PhaseMeta> = {
  checking: {
    label: 'Checking…',
    description: 'Contacting the backend health endpoint.',
    pill: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
    dot: 'animate-pulse bg-slate-400',
  },
  waking: {
    label: 'Waking the server',
    description: 'Free-tier cold start — the first request can take about a minute.',
    pill: 'border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200',
    dot: 'animate-pulse bg-amber-500',
  },
  online: {
    label: 'Operational',
    description: 'Backend health endpoint responded.',
    pill: 'border-emerald-200 bg-emerald-100 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    dot: 'bg-emerald-500',
  },
  degraded: {
    label: 'Degraded',
    description: 'Backend is up but one or more services report a problem.',
    pill: 'border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200',
    dot: 'bg-amber-500',
  },
  unreachable: {
    label: 'Unreachable',
    description: 'No response from the backend. Check VITE_API_BASE_URL and retry.',
    pill: 'border-rose-200 bg-rose-100 text-rose-800 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200',
    dot: 'bg-rose-500',
  },
};

/**
 * Home status widget for FE-1.2: shows the backend health call result and the
 * "Waking the server" state after a five-second cold start.
 */
export function HealthStatusWidget() {
  const { phase, data, error, apiBaseUrl, lastCheckedAt, isFetching, refetch } = useHealthStatus();
  const meta = PHASE_META[phase];
  const mcpEntries = Object.entries(data?.mcp ?? {});
  const traceId = error instanceof ApiError ? error.problem?.trace_id : undefined;

  return (
    <section
      aria-label="Backend status"
      className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Server className="h-4 w-4 text-clinical-600" aria-hidden="true" />
          <span>Backend Status</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium ${meta.pill}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
            {meta.label}
          </span>
          <button
            type="button"
            onClick={refetch}
            disabled={isFetching}
            aria-label="Recheck backend status"
            className="rounded border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <RotateCw
              className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <p className="mt-2 truncate font-mono text-sm font-medium text-slate-900 dark:text-slate-100">
        {apiBaseUrl}
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{meta.description}</p>

      {phase === 'waking' && (
        <div
          className="mt-3 h-1 w-full overflow-hidden rounded bg-amber-100 dark:bg-amber-950"
          role="progressbar"
          aria-label="Backend cold start in progress"
        >
          <div className="h-full w-1/2 animate-pulse rounded bg-amber-500" />
        </div>
      )}

      {(phase === 'online' || phase === 'degraded') && (
        <dl className="mt-3 space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500 dark:text-slate-400">Service</dt>
            <dd className="font-mono text-slate-900 dark:text-slate-100">
              {data?.service ?? 'Not reported'}
            </dd>
          </div>
          {data?.version && (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500 dark:text-slate-400">Version</dt>
              <dd className="font-mono text-slate-900 dark:text-slate-100">{data.version}</dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-3">
            <dt className="text-slate-500 dark:text-slate-400">MCP servers</dt>
            <dd className="flex flex-wrap justify-end gap-1">
              {mcpEntries.length > 0 ? (
                mcpEntries.map(([name, status]) => (
                  <span
                    key={name}
                    className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {name} · {status}
                  </span>
                ))
              ) : (
                <span className="italic text-slate-500 dark:text-slate-400">Not reported</span>
              )}
            </dd>
          </div>
        </dl>
      )}

      {phase === 'unreachable' && error && (
        <p className="mt-2 text-xs text-rose-700 dark:text-rose-300">
          {error.message}
          {traceId && <span className="ml-1 font-mono text-[11px]">trace {traceId}</span>}
        </p>
      )}

      {lastCheckedAt && (
        <p className="mt-3 text-[11px] text-slate-400 dark:text-slate-500">
          Last checked {lastCheckedAt.toLocaleTimeString()}
        </p>
      )}
    </section>
  );
}
