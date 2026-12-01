export function AboutPage() {
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
        About &amp; Clinical Safety Guardrails
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        The CIP frontend is a zero-trust presentation layer. It never holds secrets, never decides
        authorization, and never calls external clinical APIs directly.
      </p>
      <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
        <li>Missing fields render &ldquo;Not reported&rdquo; explicitly.</li>
        <li>All calculations execute deterministically in backend Python tools.</li>
        <li>Class A write actions require explicit user confirmation via approval tokens.</li>
        <li>WCAG 2.2 AA keyboard navigation and reduced-motion preferences are supported.</li>
      </ul>
    </div>
  );
}
