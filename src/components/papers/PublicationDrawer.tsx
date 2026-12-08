import { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useQuery } from '@tanstack/react-query';
import { Check, Copy, ExternalLink, RotateCw, X } from 'lucide-react';
import { HonestyBadge } from '@/components/common/HonestyBadge';
import { NotReported } from '@/components/common/NotReported';
import { ApiError, getPublication } from '@/services/api/client';
import type { PublicationRecord } from '@/services/api/types';

export type { PublicationRecord } from '@/services/api/types';

interface PublicationDrawerProps {
  publication?: PublicationRecord | null;
  pmid?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PublicationDrawer({
  publication = null,
  pmid = null,
  open,
  onOpenChange,
}: PublicationDrawerProps) {
  const effectivePmid = pmid ?? publication?.pmid ?? null;
  const [copied, setCopied] = useState(false);
  const [coldStart, setColdStart] = useState(false);

  useEffect(() => {
    setCopied(false);
    setColdStart(false);
  }, [effectivePmid, open]);

  const query = useQuery({
    queryKey: ['literature', 'detail', effectivePmid],
    queryFn: ({ signal }) =>
      getPublication(effectivePmid!, {
        signal,
        onColdStart: () => setColdStart(true),
      }),
    enabled: open && Boolean(effectivePmid) && publication === null,
    retry: false,
  });

  const record = publication ?? query.data?.data ?? null;
  const provenance = record?.provenance ?? query.data?.provenance ?? null;
  const traceId = query.error instanceof ApiError ? query.error.problem?.trace_id : undefined;

  async function handleCopyCitation() {
    if (!effectivePmid) return;
    const tag = `[ref:${effectivePmid}]`;
    try {
      await navigator.clipboard.writeText(tag);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby="publication-drawer-description"
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-medium text-clinical-700 dark:text-clinical-100">
                  PMID:{effectivePmid ?? '—'}
                </span>
                <HonestyBadge variant="Source verbatim" />
                {record?.stale && <HonestyBadge variant="Stale" />}
                {record?.licensed && <HonestyBadge variant="Licensed" />}
                {effectivePmid && (
                  <button
                    type="button"
                    onClick={handleCopyCitation}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-0.5 font-mono text-[11px] text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" aria-hidden="true" />
                        <span>Copy [ref:{effectivePmid}]</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              <Dialog.Title className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {record?.title ?? 'Publication details'}
              </Dialog.Title>
            </div>
            <Dialog.Close
              aria-label="Close publication details"
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>

          <div
            id="publication-drawer-description"
            className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-sm"
          >
            {query.isPending && !record && (
              <div className="space-y-3" aria-live="polite">
                {coldStart && (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
                    Waking the server — free-tier cold start in progress…
                  </p>
                )}
                <div className="h-24 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                <div className="h-32 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
              </div>
            )}

            {query.isError && !record && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-200">
                <p className="font-semibold">Unable to load publication details</p>
                <p className="mt-1">{query.error.message}</p>
                {traceId && <p className="mt-1 font-mono text-[11px]">trace {traceId}</p>}
                <button
                  type="button"
                  onClick={() => void query.refetch()}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-rose-300 bg-white px-2.5 py-1 font-medium text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
              </div>
            )}

            {record && (
              <>
                <dl className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Journal
                    </dt>
                    <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                      <NotReported value={record.journal} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Year</dt>
                    <dd className="mt-0.5 tabular-nums text-slate-900 dark:text-slate-100">
                      <NotReported value={record.year} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Publication Type
                    </dt>
                    <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                      <NotReported value={record.pubType} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">DOI</dt>
                    <dd className="mt-0.5 break-all font-mono text-xs text-slate-900 dark:text-slate-100">
                      <NotReported value={record.doi} />
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      PMCID
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs text-slate-900 dark:text-slate-100">
                      <NotReported value={record.pmcid} />
                    </dd>
                  </div>
                </dl>

                <section aria-labelledby="drawer-authors-heading">
                  <h3
                    id="drawer-authors-heading"
                    className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                  >
                    Authors
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300">
                    {record.authors.length > 0 ? (
                      record.authors.join(', ')
                    ) : (
                      <NotReported value={null} />
                    )}
                  </p>
                </section>

                <section aria-labelledby="drawer-abstract-heading">
                  <h3
                    id="drawer-abstract-heading"
                    className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                  >
                    Abstract
                  </h3>
                  <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                    <NotReported value={record.abstract} />
                  </p>
                </section>

                <section aria-labelledby="drawer-mesh-heading">
                  <h3
                    id="drawer-mesh-heading"
                    className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                  >
                    MeSH Terms
                  </h3>
                  {record.meshTerms.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {record.meshTerms.map((term) => (
                        <span
                          key={term}
                          className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {term}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <NotReported value={null} />
                  )}
                </section>

                <section
                  aria-labelledby="drawer-provenance-heading"
                  className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <h3
                    id="drawer-provenance-heading"
                    className="mb-2 font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                  >
                    Provenance Inspector
                  </h3>
                  <dl className="space-y-1.5">
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">Source</dt>
                      <dd className="font-mono text-slate-800 dark:text-slate-200">
                        <NotReported value={provenance?.source_name} />
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">Retrieved at</dt>
                      <dd className="font-mono text-slate-800 dark:text-slate-200">
                        <NotReported value={provenance?.retrieved_at} />
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">Source updated</dt>
                      <dd className="font-mono text-slate-800 dark:text-slate-200">
                        <NotReported value={provenance?.source_updated_at} />
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">License class</dt>
                      <dd className="font-mono text-slate-800 dark:text-slate-200">
                        <NotReported value={provenance?.license_class} />
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">Payload SHA-256</dt>
                      <dd className="max-w-[220px] truncate font-mono text-slate-800 dark:text-slate-200">
                        <NotReported value={provenance?.payload_sha256} />
                      </dd>
                    </div>
                  </dl>
                </section>
              </>
            )}
          </div>

          {record && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-3 text-xs dark:border-slate-800">
              <a
                href={`https://pubmed.ncbi.nlm.nih.gov/${record.pmid}/`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-clinical-700 hover:underline dark:text-clinical-100"
              >
                View on PubMed
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <div className="flex items-center gap-4">
                {record.oaUrl && (
                  <a
                    href={record.oaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-emerald-700 hover:underline dark:text-emerald-300"
                  >
                    Open-Access Full Text
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                {record.doi && (
                  <a
                    href={`https://doi.org/${record.doi}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:underline dark:text-slate-300"
                  >
                    Resolve DOI
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
