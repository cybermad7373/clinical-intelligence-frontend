import * as Dialog from '@radix-ui/react-dialog';
import { ExternalLink, X } from 'lucide-react';
import { HonestyBadge } from '@/components/honesty/HonestyBadge';
import { NotReported } from '@/components/honesty/NotReported';

export interface PublicationRecord {
  pmid: string;
  title: string;
  authors: string[];
  journal: string;
  year: string;
  pubType: string;
  doi?: string | null;
  pmcid?: string | null;
  abstract?: string | null;
  meshTerms: string[];
}

interface PublicationDrawerProps {
  publication: PublicationRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PublicationDrawer({ publication, open, onOpenChange }: PublicationDrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby="publication-drawer-description"
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span className="font-mono text-xs font-medium text-clinical-700 dark:text-clinical-100">
                  PMID:{publication?.pmid ?? '—'}
                </span>
                <HonestyBadge variant="Source verbatim" />
              </div>
              <Dialog.Title className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {publication?.title ?? 'Publication details'}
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
            {publication && (
              <>
                <dl className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Journal
                    </dt>
                    <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                      <NotReported value={publication.journal} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Year</dt>
                    <dd className="mt-0.5 text-slate-900 dark:text-slate-100">
                      <NotReported value={publication.year} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">DOI</dt>
                    <dd className="mt-0.5 font-mono text-xs text-slate-900 dark:text-slate-100">
                      <NotReported value={publication.doi} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      PMCID
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs text-slate-900 dark:text-slate-100">
                      <NotReported value={publication.pmcid} />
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
                    {publication.authors.length > 0 ? (
                      publication.authors.join(', ')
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
                    <NotReported value={publication.abstract} />
                  </p>
                </section>

                <section aria-labelledby="drawer-mesh-heading">
                  <h3
                    id="drawer-mesh-heading"
                    className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                  >
                    MeSH Terms
                  </h3>
                  {publication.meshTerms.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {publication.meshTerms.map((term) => (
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
              </>
            )}
          </div>

          {publication && (
            <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3 text-xs dark:border-slate-800">
              <a
                href={`https://pubmed.ncbi.nlm.nih.gov/${publication.pmid}/`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-clinical-700 hover:underline dark:text-clinical-100"
              >
                View on PubMed
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              {publication.doi && (
                <a
                  href={`https://doi.org/${publication.doi}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:underline dark:text-slate-300"
                >
                  Resolve DOI
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
