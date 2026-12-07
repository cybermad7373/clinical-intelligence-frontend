import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { NotReported } from '@/components/common/NotReported';
import type { SsePlanEvent, SseTraceEvent, SseUsageEvent } from '@/services/api/types';

interface TracePanelProps {
  plan: SsePlanEvent | null;
  traces: SseTraceEvent[];
  usage: SseUsageEvent | null;
}

export function TracePanel({ plan, traces, usage }: TracePanelProps) {
  if (!plan && traces.length === 0 && !usage) {
    return (
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Execution plan and MCP tool calls will appear here once a query runs.
      </p>
    );
  }

  return (
    <div className="space-y-4 text-xs">
      {plan && (
        <section aria-label="Execution plan" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-800 dark:text-slate-200">Plan</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {plan.route}
            </span>
          </div>
          <ul className="space-y-1.5">
            {plan.steps.map((step) => (
              <li
                key={step.id}
                className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-medium text-clinical-700 dark:text-clinical-100">
                    {step.server}.{step.tool}
                  </span>
                  <span className="text-[11px] capitalize text-slate-500 dark:text-slate-400">
                    {step.status}
                  </span>
                </div>
                <p className="mt-0.5 text-slate-600 dark:text-slate-400">{step.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {traces.length > 0 && (
        <section aria-label="Tool call trace" className="space-y-2">
          <p className="font-semibold text-slate-800 dark:text-slate-200">Tool Executions</p>
          <ul className="space-y-1.5">
            {traces.map((trace) => (
              <li
                key={trace.call_id}
                className="rounded-lg border border-slate-200 p-2 dark:border-slate-800"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono font-medium text-slate-800 dark:text-slate-200">
                    {trace.status === 'ok' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                    )}
                    {trace.server}:{trace.tool}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {trace.duration_ms !== null ? `${trace.duration_ms} ms` : 'Not reported'}
                  </span>
                </div>
                <p className="mt-1 text-slate-500 dark:text-slate-400">
                  Records:{' '}
                  <span className="tabular-nums">
                    {trace.record_count !== null ? (
                      String(trace.record_count)
                    ) : (
                      <NotReported value={null} />
                    )}
                  </span>
                  {trace.message ? ` · ${trace.message}` : ''}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {usage && (
        <section
          aria-label="Token usage"
          className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950/60"
        >
          <p className="font-semibold text-slate-800 dark:text-slate-200">Metering</p>
          <p className="mt-1 tabular-nums text-slate-600 dark:text-slate-400">
            Prompt: {usage.prompt_tokens} · Completion: {usage.completion_tokens}
            {usage.model ? ` · ${usage.model}` : ''}
          </p>
        </section>
      )}
    </div>
  );
}
