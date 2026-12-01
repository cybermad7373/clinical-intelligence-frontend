interface NotReportedProps {
  value?: string | null;
  className?: string;
}

/**
 * Honesty gate component (AC-4): missing source fields render "Not reported"
 * rather than silent nulls or guesses.
 */
export function NotReported({ value, className = '' }: NotReportedProps) {
  if (value && value.trim().length > 0) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span className={`italic text-slate-500 dark:text-slate-400 ${className}`}>Not reported</span>
  );
}
