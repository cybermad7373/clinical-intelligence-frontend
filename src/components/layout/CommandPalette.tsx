import { useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Home,
  Info,
  MessageSquareText,
  Moon,
  Search,
  Sliders,
  Sun,
  X,
} from 'lucide-react';
import { useAppStore, type DensityMode, type ScopeMode } from '@/features/workspace/useAppStore';

interface PaletteAction {
  id: string;
  group: 'Navigation' | 'Scope' | 'Appearance';
  label: string;
  hint?: string;
  icon: typeof Home;
  run: () => void;
}

interface CommandPaletteProps {
  returnFocusRef?: React.RefObject<HTMLButtonElement>;
}

export function CommandPalette({ returnFocusRef }: CommandPaletteProps) {
  const navigate = useNavigate();
  const { commandPaletteOpen, setCommandPaletteOpen, theme, toggleTheme, setScope, setDensity } =
    useAppStore();
  const [query, setQuery] = useState('');
  const listRef = useRef<HTMLUListElement>(null);

  function handleCommandNavigation(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;

    const buttons = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>('button[data-command-item]') ?? []
    );
    if (buttons.length === 0) return;

    event.preventDefault();
    const currentIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
    let nextIndex: number;

    if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = buttons.length - 1;
    } else if (event.key === 'ArrowDown') {
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % buttons.length;
    } else {
      nextIndex = currentIndex <= 0 ? buttons.length - 1 : currentIndex - 1;
    }

    buttons[nextIndex]?.focus();
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  const actions = useMemo<PaletteAction[]>(() => {
    const closeAndRun = (fn: () => void) => () => {
      fn();
      setCommandPaletteOpen(false);
      setQuery('');
    };

    const scopes: ScopeMode[] = ['Open', 'Focused', 'Project'];
    const densities: DensityMode[] = ['compact', 'comfortable', 'spacious'];

    return [
      {
        id: 'nav-home',
        group: 'Navigation',
        label: 'Go to Home',
        hint: '/',
        icon: Home,
        run: closeAndRun(() => navigate('/')),
      },
      {
        id: 'nav-search',
        group: 'Navigation',
        label: 'Go to Literature Search',
        hint: '/search',
        icon: BookOpen,
        run: closeAndRun(() => navigate('/search')),
      },
      {
        id: 'nav-assistant',
        group: 'Navigation',
        label: 'Go to AI Assistant',
        hint: '/assistant',
        icon: MessageSquareText,
        run: closeAndRun(() => navigate('/assistant')),
      },
      {
        id: 'nav-about',
        group: 'Navigation',
        label: 'Go to About & Guardrails',
        hint: '/about',
        icon: Info,
        run: closeAndRun(() => navigate('/about')),
      },
      ...scopes.map((scopeOption) => ({
        id: `scope-${scopeOption.toLowerCase()}`,
        group: 'Scope' as const,
        label: `Set evidence scope: ${scopeOption}`,
        hint: 'Hint only',
        icon: Sliders,
        run: closeAndRun(() => setScope(scopeOption)),
      })),
      ...densities.map((densityOption) => ({
        id: `density-${densityOption}`,
        group: 'Appearance' as const,
        label: `Set interface density: ${densityOption}`,
        icon: Sliders,
        run: closeAndRun(() => setDensity(densityOption)),
      })),
      {
        id: 'theme-toggle',
        group: 'Appearance',
        label: `Switch to ${theme === 'light' ? 'dark' : 'light'} theme`,
        icon: theme === 'light' ? Moon : Sun,
        run: closeAndRun(() => toggleTheme()),
      },
    ];
  }, [navigate, setCommandPaletteOpen, setDensity, setScope, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return actions;
    return actions.filter(
      (action) =>
        action.label.toLowerCase().includes(needle) ||
        action.group.toLowerCase().includes(needle) ||
        (action.hint?.toLowerCase().includes(needle) ?? false)
    );
  }, [actions, query]);

  return (
    <Dialog.Root
      open={commandPaletteOpen}
      onOpenChange={(open) => {
        setCommandPaletteOpen(open);
        if (!open) setQuery('');
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby="command-palette-description"
          onKeyDown={handleCommandNavigation}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocusRef?.current?.focus();
          }}
          className="fixed left-1/2 top-20 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <Search className="h-4 w-4 text-slate-400" aria-hidden="true" />
            <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Jump to route, scope, density, or theme..."
              aria-label="Filter commands"
              autoFocus
              className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
            />
            <Dialog.Close
              aria-label="Close command palette"
              className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </Dialog.Close>
          </div>
          <p id="command-palette-description" className="sr-only">
            Quick navigation and workspace display controls.
          </p>

          <p className="sr-only" role="status" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'command' : 'commands'} available
          </p>

          <ul
            ref={listRef}
            aria-label="Available commands"
            className="max-h-72 overflow-y-auto p-2 text-sm"
          >
            {filtered.map((action) => {
              const Icon = action.icon;
              return (
                <li key={action.id}>
                  <button
                    type="button"
                    data-command-item
                    onClick={action.run}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-clinical-600" aria-hidden="true" />
                      <span>{action.label}</span>
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {action.hint ?? action.group}
                    </span>
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-3 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No matching commands for &ldquo;{query}&rdquo;.
              </li>
            )}
          </ul>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
