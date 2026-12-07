import { HonestyBadge } from '@/components/common/HonestyBadge';
import { NotReported } from '@/components/common/NotReported';
import type { ArtifactPayload } from '@/services/api/types';

interface ArtifactCanvasProps {
  artifacts: ArtifactPayload[];
}

/**
 * Renders structured table artifacts and safely falls back to a generic JSON
 * viewer for unknown artifact types (TRD §9).
 */
export function ArtifactCanvas({ artifacts }: ArtifactCanvasProps) {
  if (artifacts.length === 0) {
    return (
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Structured tables and JSON fallback canvases render here when emitted by a response.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {artifacts.map((artifact) => (
        <section
          key={artifact.id}
          aria-label={artifact.title}
          className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {artifact.title}
            </h3>
            {artifact.derivation?.method && <HonestyBadge variant="Derived" />}
          </div>

          {artifact.kind === 'table' && artifact.columns && artifact.rows ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    {artifact.columns.map((col) => (
                      <th key={col} scope="col" className="py-1.5 pr-3 font-medium">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {artifact.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {artifact.columns!.map((col) => {
                        const raw = row[col];
                        const display =
                          raw === null || raw === undefined || String(raw).trim() === ''
                            ? null
                            : String(raw);
                        return (
                          <td
                            key={col}
                            className="py-1.5 pr-3 tabular-nums text-slate-700 dark:text-slate-300"
                          >
                            <NotReported value={display} />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <pre className="max-h-60 overflow-auto rounded bg-slate-100 p-2 font-mono text-[11px] text-slate-800 dark:bg-slate-950 dark:text-slate-200">
              {JSON.stringify(artifact.data ?? artifact, null, 2)}
            </pre>
          )}
        </section>
      ))}
    </div>
  );
}
