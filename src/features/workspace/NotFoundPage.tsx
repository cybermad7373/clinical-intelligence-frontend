import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-clinical-700 dark:text-clinical-100">
        404 · Route Not Found
      </p>
      <h1 className="mt-2 text-xl font-semibold text-slate-900 dark:text-slate-100">
        This workspace route does not exist yet
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
        Return to the platform overview or jump directly to the Literature Search explorer.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
        <Link
          to="/search"
          className="inline-flex items-center gap-1.5 rounded-lg bg-clinical-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-clinical-700"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Literature Search
        </Link>
      </div>
    </div>
  );
}
