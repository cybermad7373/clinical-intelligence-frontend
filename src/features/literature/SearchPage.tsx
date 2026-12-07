import { useState } from 'react';
import { ChevronLeft, ChevronRight, Filter, RotateCw, Search, X } from 'lucide-react';
import { HonestyBadge } from '@/components/common/HonestyBadge';
import { NotReported } from '@/components/common/NotReported';
import { PartialSourceBanner } from '@/components/common/PartialSourceBanner';
import { PublicationDrawer, type PublicationRecord } from '@/components/papers/PublicationDrawer';
import { ApiError } from '@/services/api/client';
import { useLiteratureSearch } from '@/features/literature/useLiteratureSearch';

const PUBLICATION_TYPES = [
  'All',
  'Randomized Controlled Trial',
  'Clinical Trial',
  'Meta-Analysis',
  'Systematic Review',
  'Observational Study',
  'Review',
  'Guideline',
] as const;

const PAGE_SIZE = 5;

export function SearchPage() {
  const [draftQuery, setDraftQuery] = useState('');
  const [draftFromYear, setDraftFromYear] = useState('');
  const [draftToYear, setDraftToYear] = useState('');
  const [draftPubType, setDraftPubType] = useState<string>('All');

  const [applied, setApplied] = useState({
    q: '',
    fromYear: '',
    toYear: '',
    pubType: 'All',
    page: 1,
    pageSize: PAGE_SIZE,
  });

  const [selected, setSelected] = useState<PublicationRecord | null>(null);

  const { data, error, isPending, isFetching, isError, coldStart, refetch } =
    useLiteratureSearch(applied);

  const items = data?.data.items ?? [];
  const total = data?.data.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / applied.pageSize));
  const traceId = error instanceof ApiError ? error.problem?.trace_id : undefined;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setApplied({
      q: draftQuery,
      fromYear: draftFromYear,
      toYear: draftToYear,
      pubType: draftPubType,
      page: 1,
      pageSize: PAGE_SIZE,
    });
  }

  function handleResetFilters() {
    setDraftQuery('');
    setDraftFromYear('');
    setDraftToYear('');
    setDraftPubType('All');
    setApplied({
      q: '',
      fromYear: '',
      toYear: '',
      pubType: 'All',
      page: 1,
      pageSize: PAGE_SIZE,
    });
  }

  function goToPage(nextPage: number) {
    setApplied((prev) => ({
      ...prev,
      page: Math.max(1, Math.min(totalPages, nextPage)),
    }));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Literature Search
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Zero-LLM PubMed explorer via{' '}
            <span className="font-mono">/api/v1/explore/literature</span>
          </p>
        </div>
        <HonestyBadge variant="Source verbatim" />
      </div>

      <form
        onSubmit={handleSubmit}
        className="cip-card-pad space-y-3 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Search PubMed query or PMID</span>
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={draftQuery}
              onChange={(e) => setDraftQuery(e.target.value)}
              placeholder="Search by keyword, condition, MeSH, or PMID..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-clinical-600 px-4 py-2 text-sm font-medium text-white hover:bg-clinical-700"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Search</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span className="text-slate-600 dark:text-slate-300">Type</span>
            <select
              aria-label="Publication type"
              value={draftPubType}
              onChange={(e) => {
                const nextType = e.target.value;
                setDraftPubType(nextType);
                setApplied((prev) => ({ ...prev, pubType: nextType, page: 1 }));
              }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {PUBLICATION_TYPES.map((typeOption) => (
                <option key={typeOption} value={typeOption}>
                  {typeOption === 'All' ? 'All publication types' : typeOption}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5">
            <span className="text-slate-600 dark:text-slate-300">From year</span>
            <input
              type="number"
              inputMode="numeric"
              min="1900"
              max="2100"
              placeholder="e.g. 2020"
              value={draftFromYear}
              onChange={(e) => setDraftFromYear(e.target.value)}
              className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 tabular-nums text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <label className="flex items-center gap-1.5">
            <span className="text-slate-600 dark:text-slate-300">To year</span>
            <input
              type="number"
              inputMode="numeric"
              min="1900"
              max="2100"
              placeholder="e.g. 2026"
              value={draftToYear}
              onChange={(e) => setDraftToYear(e.target.value)}
              className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 tabular-nums text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          {(applied.q || applied.fromYear || applied.toYear || applied.pubType !== 'All') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              Clear filters
            </button>
          )}
        </div>
      </form>

      {isPending && (
        <div className="space-y-3" aria-live="polite" aria-label="Loading search results">
          {coldStart && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
              Waking the server — free-tier cold start can take up to a minute.
            </div>
          )}
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-100"
        >
          <p className="font-semibold">Unable to retrieve literature records</p>
          <p className="mt-1 text-xs text-rose-800 dark:text-rose-200">
            {error.message}
            {traceId && <span className="ml-2 font-mono">trace {traceId}</span>}
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry search
          </button>
        </div>
      )}

      {data && (
        <>
          {data.partial && (
            <PartialSourceBanner
              warnings={data.warnings}
              failedSources={data.failed_sources}
              onRetry={() => void refetch()}
              isRetrying={isFetching}
            />
          )}

          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              {total} {total === 1 ? 'record' : 'records'} found
              {total > 0 ? ` · Page ${applied.page} of ${totalPages}` : ''}
            </span>
            {data.provenance && (
              <span className="font-mono text-[11px]">Source: {data.provenance.source_name}</span>
            )}
          </div>

          <ul className="space-y-3" aria-label="Search results">
            {items.map((pub) => (
              <li key={pub.pmid}>
                <button
                  type="button"
                  onClick={() => setSelected(pub)}
                  className="cip-card-pad w-full rounded-xl border border-slate-200 bg-white text-left transition-colors hover:border-clinical-500 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-clinical-700 dark:text-clinical-100">
                      PMID:{pub.pmid}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <NotReported value={pub.pubType} />
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {pub.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    <NotReported value={pub.journal} /> ·{' '}
                    <span className="tabular-nums">
                      <NotReported value={pub.year} />
                    </span>{' '}
                    · DOI: <NotReported value={pub.doi} />
                  </p>
                </button>
              </li>
            ))}

            {items.length === 0 && (
              <li className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  No publications match your current query or filters.
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Try broadening the date range, switching to All publication types, or searching by
                  keyword.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Reset all filters
                </button>
              </li>
            )}
          </ul>

          {total > applied.pageSize && (
            <nav
              aria-label="Search results pagination"
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                disabled={applied.page <= 1 || isFetching}
                onClick={() => goToPage(applied.page - 1)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Previous
              </button>
              <span className="tabular-nums text-slate-600 dark:text-slate-300">
                Page {applied.page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={applied.page >= totalPages || isFetching}
                onClick={() => goToPage(applied.page + 1)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}

      <PublicationDrawer
        publication={selected}
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      />
    </div>
  );
}
