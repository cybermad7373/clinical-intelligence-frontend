import { Component, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Last-resort UI boundary (FE-4.3): keeps an unexpected render error from
 * blanking the workspace and never prints raw error payloads or user data.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    console.error('Unhandled UI error caught by the fallback boundary.');
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
          <div
            role="alert"
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-clinical-700 dark:text-clinical-100">
              CIP
            </p>
            <h1 className="mt-2 text-lg font-semibold">Something went wrong</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              The interface hit an unexpected error. No data was sent anywhere.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-clinical-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-clinical-700"
            >
              Reload workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
