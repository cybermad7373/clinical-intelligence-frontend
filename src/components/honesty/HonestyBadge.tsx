export type HonestyBadgeVariant =
  | 'Derived'
  | 'Estimate'
  | 'AI synthesis'
  | 'Source verbatim'
  | 'Conflict'
  | 'Stale'
  | 'Licensed'
  | 'Approval required';

const VARIANT_STYLES: Record<HonestyBadgeVariant, string> = {
  Derived:
    'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800',
  Estimate:
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800',
  'AI synthesis':
    'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-800',
  'Source verbatim':
    'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800',
  Conflict:
    'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800',
  Stale:
    'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950 dark:text-orange-200 dark:border-orange-800',
  Licensed:
    'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950 dark:text-purple-200 dark:border-purple-800',
  'Approval required':
    'bg-red-100 text-red-800 border-red-300 dark:bg-red-950 dark:text-red-200 dark:border-red-800',
};

interface HonestyBadgeProps {
  variant: HonestyBadgeVariant;
  className?: string;
}

export function HonestyBadge({ variant, className = '' }: HonestyBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${VARIANT_STYLES[variant]} ${className}`}
    >
      {variant}
    </span>
  );
}
