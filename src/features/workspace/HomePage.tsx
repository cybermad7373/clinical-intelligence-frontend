import { Link } from 'react-router-dom';
import { Activity, ArrowRight, BookOpen, MessageSquareText, Server } from 'lucide-react';
import { getApiBaseUrl } from '@/services/api/client';
import { HonestyBadge } from '@/components/common/HonestyBadge';
import { useAppStore } from '@/features/workspace/useAppStore';

export function HomePage() {
  const scope = useAppStore((s) => s.scope);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-clinical-700 dark:text-clinical-100">
              Stage S0 · Foundations & Wireframes
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Clinical Intelligence Platform
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Evidence-locked clinical literature search and citation-backed synthesis. Active scope
              hint: <span className="font-mono font-medium">{scope}</span>.
            </p>
          </div>
          <HonestyBadge variant="Source verbatim" />
        </div>
      </section>

      <section aria-label="Platform status" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Server className="h-4 w-4 text-clinical-600" aria-hidden="true" />
            <span>Backend API Target</span>
          </div>
          <p className="mt-2 truncate font-mono text-sm font-medium text-slate-900 dark:text-slate-100">
            {getApiBaseUrl()}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Health check &amp; 5s cold-start banner wired in Stage S1.
          </p>
        </div>

        <Link
          to="/search"
          className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-clinical-500 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <BookOpen className="h-4 w-4 text-clinical-600" aria-hidden="true" />
              <span>Literature Explorer</span>
            </div>
            <ArrowRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Search PubMed Wireframe
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Query filters, result list, and publication detail drawer.
          </p>
        </Link>

        <Link
          to="/assistant"
          className="group rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-clinical-500 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <MessageSquareText className="h-4 w-4 text-clinical-600" aria-hidden="true" />
              <span>Synthesis Studio</span>
            </div>
            <ArrowRight
              className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            AI Assistant Wireframe
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Stage bar, citation-locked stream, and right evidence rail.
          </p>
        </Link>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <Activity className="h-4 w-4 text-clinical-600" aria-hidden="true" />
          <span>Honesty &amp; Provenance Badges</span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Standardized provenance indicators required across all CIP canvases (TRD §9).
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <HonestyBadge variant="Source verbatim" />
          <HonestyBadge variant="AI synthesis" />
          <HonestyBadge variant="Derived" />
          <HonestyBadge variant="Estimate" />
          <HonestyBadge variant="Conflict" />
          <HonestyBadge variant="Stale" />
          <HonestyBadge variant="Licensed" />
          <HonestyBadge variant="Approval required" />
        </div>
      </section>
    </div>
  );
}
