import { AlertTriangle, RotateCw } from 'lucide-react';
import { HonestyBadge } from '@/components/common/HonestyBadge';
import type { ToolWarning } from '@/services/api/types';

interface PartialSourceBannerProps {
  warnings?: ToolWarning[];
  failedSources?: string[];
  onRetry?: (source?: string) => void;
  isRetrying?: boolean;
}

/**
 * Honesty banner for partial-source responses (AC-5, FE-3.3): keeps already
 * retrieved evidence visible and offers retry for only the failed source.
 */
export function PartialSourceBanner({
  warnings = [],
  failedSources = [],
  onRetry,
  isRetrying = false,
}: PartialSourceBannerProps) {
  if (warnings.length === 0 && failedSources.length === 0) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-100"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">Partial evidence returned</span>
              <HonestyBadge variant="Stale" />
              {failedSources.map((src) => (
                <span
                  key={src}
                  className="rounded bg-amber-200/70 px-1.5 py-0.5 font-mono text-[11px] dark:bg-amber-900"
                >
                  {src}
                </span>
              ))}
            </div>
            {warnings.map((warning, index) => (
              <p key={`${warning.code}-${index}`} className="text-amber-900 dark:text-amber-200">
                {warning.source ? (
                  <span className="font-mono font-medium">{warning.source}: </span>
                ) : null}
                {warning.message}
              </p>
            ))}
          </div>
        </div>

        {onRetry && (
          <button
            type="button"
            disabled={isRetrying}
            onClick={() => onRetry(failedSources[0])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-white px-2.5 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-amber-700 dark:bg-amber-900/50 dark:text-amber-100 dark:hover:bg-amber-900"
          >
            <RotateCw
              className={`h-3.5 w-3.5 ${isRetrying ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isRetrying ? 'Retrying…' : 'Retry failed source'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
