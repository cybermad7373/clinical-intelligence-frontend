import { useRef } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  Command,
  FlaskConical,
  Home,
  Info,
  MessageSquareText,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { useAppStore, type DensityMode, type ScopeMode } from '@/features/workspace/useAppStore';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/search', label: 'Literature Search', icon: BookOpen },
  { to: '/assistant', label: 'AI Assistant', icon: MessageSquareText },
  { to: '/about', label: 'About & Guardrails', icon: Info },
];

const SCOPES: ScopeMode[] = ['Open', 'Focused', 'Project'];
const DENSITIES: { value: DensityMode; label: string }[] = [
  { value: 'compact', label: 'Compact' },
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'spacious', label: 'Spacious' },
];

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const {
    theme,
    toggleTheme,
    scope,
    setScope,
    density,
    setDensity,
    sidebarOpen,
    toggleSidebar,
    commandPaletteOpen,
    setCommandPaletteOpen,
  } = useAppStore();

  const mocksEnabled = import.meta.env.VITE_ENABLE_MOCKS === 'true';
  const commandTriggerRef = useRef<HTMLButtonElement>(null);

  return (
    <div
      data-density={density}
      className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-clinical-600 focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      {mocksEnabled && (
        <div
          role="region"
          aria-label="Mock API notice"
          className="border-b border-amber-300 bg-amber-50 px-4 py-1.5 text-center text-xs font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/80 dark:text-amber-200"
        >
          <span className="inline-flex items-center gap-1.5">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            Contract Mock Mode (MSW) active — deterministic S2/S3 fixtures for UI development; not
            live clinical data.
          </span>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleSidebar}
              aria-expanded={sidebarOpen}
              aria-controls="primary-sidebar"
              aria-label={sidebarOpen ? 'Collapse navigation sidebar' : 'Expand navigation sidebar'}
              className="hidden rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 md:inline-flex"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-clinical-600 text-white">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-semibold tracking-tight">CIP</span>
              <span className="hidden text-xs text-slate-500 dark:text-slate-400 sm:inline">
                Clinical Intelligence Platform
              </span>
            </div>
            <span className="hidden rounded border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 lg:inline">
              Public Sandbox · P0
            </span>
          </div>

          <div className="flex items-center gap-2">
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

            <div
              role="group"
              aria-label="Interface density"
              className="hidden items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800 xl:inline-flex"
            >
              {DENSITIES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setDensity(item.value)}
                  aria-pressed={density === item.value}
                  className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                    density === item.value
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              ref={commandTriggerRef}
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Open command palette: Commands ⌘K"
              aria-haspopup="dialog"
              aria-expanded={commandPaletteOpen}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Commands</span>{' '}
              <kbd className="hidden rounded bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-400 md:inline">
                ⌘K
              </kbd>
            </button>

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
        {sidebarOpen && (
          <aside
            id="primary-sidebar"
            aria-label="Primary navigation"
            className="hidden w-56 shrink-0 md:flex md:flex-col md:justify-between"
          >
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

            <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              <p className="font-semibold text-slate-800 dark:text-slate-200">Active Context</p>
              <p className="mt-1">
                Scope hint: <span className="font-mono font-medium">{scope}</span>
              </p>
              <p>
                Density: <span className="font-mono font-medium">{density}</span>
              </p>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                Server enforces final tenant &amp; policy authorization.
              </p>
            </div>
          </aside>
        )}

        <main id="main-content" className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 md:hidden">
            <nav aria-label="Mobile navigation" className="flex gap-1 overflow-x-auto pb-1">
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

            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 sm:hidden">
              <span>Scope:</span>
              <select
                aria-label="Mobile evidence scope"
                value={scope}
                onChange={(e) => setScope(e.target.value as ScopeMode)}
                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                {SCOPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {children}
        </main>
      </div>

      <CommandPalette returnFocusRef={commandTriggerRef} />
    </div>
  );
}
