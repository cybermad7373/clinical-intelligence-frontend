import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';
export type ScopeMode = 'Open' | 'Focused' | 'Project';
export type DensityMode = 'compact' | 'comfortable' | 'spacious';

interface AppState {
  theme: ThemeMode;
  scope: ScopeMode;
  density: DensityMode;
  sidebarOpen: boolean;
  toggleTheme: () => void;
  setScope: (scope: ScopeMode) => void;
  setDensity: (density: DensityMode) => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  theme: 'light',
  scope: 'Open',
  density: 'comfortable',
  sidebarOpen: true,
  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'light' ? 'dark' : 'light';
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next === 'dark');
      }
      return { theme: next };
    }),
  setScope: (scope) => set({ scope }),
  setDensity: (density) => set({ density }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
}));
