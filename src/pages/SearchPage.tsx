import { useState } from 'react';
import { Filter, Search } from 'lucide-react';
import { HonestyBadge } from '@/components/honesty/HonestyBadge';
import { NotReported } from '@/components/honesty/NotReported';
import {
  PublicationDrawer,
  type PublicationRecord,
} from '@/components/publication/PublicationDrawer';

const SAMPLE_PUBLICATIONS: PublicationRecord[] = [
  {
    pmid: '38412019',
    title: 'Phase 3 Randomized Trial of Targeted Therapy in Relapsed Solid Tumors',
    authors: ['Patel A', 'Chen L', 'Okafor M'],
    journal: 'New England Journal of Medicine',
    year: '2025',
    pubType: 'Randomized Controlled Trial',
    doi: '10.1056/NEJMoa2025001',
    pmcid: 'PMC10984321',
    abstract:
      'Wireframe sample record demonstrating citation provenance, MeSH term display, and structured publication metadata.',
    meshTerms: ['Neoplasms', 'Randomized Controlled Trial', 'Progression-Free Survival'],
  },
  {
    pmid: '37904512',
    title: 'Real-World Enrollment Feasibility Across Multicenter Oncology Registries',
    authors: ['Gomez R', 'Lindqvist S'],
    journal: 'Journal of Clinical Oncology',
    year: '2024',
    pubType: 'Observational Study',
    doi: null,
    pmcid: null,
    abstract: null,
    meshTerms: ['Patient Selection', 'Multicenter Study'],
  },
];

export function SearchPage() {
  const [query, setQuery] = useState('');
  const [pubType, setPubType] = useState('All');
  const [selected, setSelected] = useState<PublicationRecord | null>(null);

  const filtered = SAMPLE_PUBLICATIONS.filter((item) => {
    const matchesQuery =
      query.trim() === '' ||
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.pmid.includes(query.trim());
    const matchesType = pubType === 'All' || item.pubType === pubType;
    return matchesQuery && matchesType;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Literature Search
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            S0 wireframe · Zero-LLM PubMed explorer (live API integration in Stage S2).
          </p>
        </div>
        <HonestyBadge variant="Source verbatim" />
      </div>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row"
      >
        <label className="relative flex-1">
          <span className="sr-only">Search PubMed query or PMID</span>
          <Search
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by keyword, condition, or PMID..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

        <label className="flex items-center gap-2 text-sm">
          <Filter className="h-4 w-4 text-slate-400" aria-hidden="true" />
          <span className="sr-only">Publication type</span>
          <select
            value={pubType}
            onChange={(e) => setPubType(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="All">All publication types</option>
            <option value="Randomized Controlled Trial">Randomized Controlled Trial</option>
            <option value="Observational Study">Observational Study</option>
          </select>
        </label>
      </form>

      <ul className="space-y-3" aria-label="Search results">
        {filtered.map((pub) => (
          <li key={pub.pmid}>
            <button
              type="button"
              onClick={() => setSelected(pub)}
              className="w-full rounded-xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-clinical-500 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-clinical-700 dark:text-clinical-100">
                  PMID:{pub.pmid}
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {pub.pubType}
                </span>
              </div>
              <h2 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {pub.title}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {pub.journal} · {pub.year} · DOI: <NotReported value={pub.doi} />
              </p>
            </button>
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            No sample publications match your filter.
          </li>
        )}
      </ul>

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
