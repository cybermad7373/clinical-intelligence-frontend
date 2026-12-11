import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';
export type ScopeMode = 'Open' | 'Focused' | 'Project';
export type DensityMode = 'compact' | 'comfortable' | 'spacious';

const THEME_STORAGE_KEY = 'cip.theme';
const DENSITY_STORAGE_KEY = 'cip.density';
const SCOPE_STORAGE_KEY = 'cip.scope';

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    if (typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'light';
}

function readInitialDensity(): DensityMode {
  if (typeof window === 'undefined') return 'comfortable';
  try {
    const stored = window.localStorage.getItem(DENSITY_STORAGE_KEY);
    if (stored === 'compact' || stored === 'comfortable' || stored === 'spacious') {
      return stored;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'comfortable';
}

function readInitialScope(): ScopeMode {
  if (typeof window === 'undefined') return 'Open';
  try {
    const stored = window.localStorage.getItem(SCOPE_STORAGE_KEY);
    if (stored === 'Open' || stored === 'Focused' || stored === 'Project') {
      return stored;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return 'Open';
}

function persistScope(scope: ScopeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SCOPE_STORAGE_KEY, scope);
  } catch {
    // Ignore storage access restrictions
  }
}

function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access restrictions
    }
  }
}

function applyDensityToDocument(density: DensityMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.density = density;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DENSITY_STORAGE_KEY, density);
    } catch {
      // Ignore storage access restrictions
    }
  }
}

interface AppState {
  theme: ThemeMode;
  scope: ScopeMode;
  density: DensityMode;
  sidebarOpen: boolean;
  commandPaletteOpen: boolean;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  setScope: (scope: ScopeMode) => void;
  setDensity: (density: DensityMode) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
}

const initialTheme = readInitialTheme();
const initialDensity = readInitialDensity();
const initialScope = readInitialScope();
applyThemeToDocument(initialTheme);
applyDensityToDocument(initialDensity);

export const useAppStore = create<AppState>((set) => ({
  theme: initialTheme,
  scope: initialScope,
  density: initialDensity,
  sidebarOpen: true,
  commandPaletteOpen: false,
  toggleTheme: () =>
    set((state) => {
      const next: ThemeMode = state.theme === 'light' ? 'dark' : 'light';
      applyThemeToDocument(next);
      return { theme: next };
    }),
  setTheme: (theme) => {
    applyThemeToDocument(theme);
    set({ theme });
  },
  setScope: (scope) => {
    persistScope(scope);
    set({ scope });
  },
  setDensity: (density) => {
    applyDensityToDocument(density);
    set({ density });
  },
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
}));
