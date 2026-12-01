import { NavLink } from 'react-router-dom';
import { BookOpen, Home, Info, MessageSquareText, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useAppStore, type ScopeMode } from '@/features/workspace/useAppStore';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/search', label: 'Literature Search', icon: BookOpen },
  { to: '/assistant', label: 'AI Assistant', icon: MessageSquareText },
  { to: '/about', label: 'About & Guardrails', icon: Info },
];

const SCOPES: ScopeMode[] = ['Open', 'Focused', 'Project'];

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const { theme, toggleTheme, scope, setScope } = useAppStore();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-clinical-600 focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-clinical-600 text-white">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <span className="text-sm font-semibold tracking-tight">CIP</span>
              <span className="ml-2 hidden text-xs text-slate-500 dark:text-slate-400 sm:inline">
                Clinical Intelligence Platform
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              role="group"
              aria-label="Evidence scope selector"
              className="hidden items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800 sm:inline-flex"
            >
              {SCOPES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setScope(item)}
                  aria-pressed={scope === item}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    scope === item
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6">
        <aside aria-label="Primary navigation" className="hidden w-56 shrink-0 md:block">
          <nav className="space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-clinical-50 text-clinical-700 dark:bg-clinical-700/20 dark:text-clinical-100'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>

        <main id="main-content" className="min-w-0 flex-1">
          <nav
            aria-label="Mobile navigation"
            className="mb-4 flex gap-1 overflow-x-auto pb-1 md:hidden"
          >
            {NAV_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium ${
                    isActive
                      ? 'bg-clinical-600 text-white'
                      : 'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {children}
        </main>
      </div>
    </div>
  );
}
