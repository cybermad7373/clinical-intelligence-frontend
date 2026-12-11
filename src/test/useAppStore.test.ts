import { afterEach, describe, expect, it, vi } from 'vitest';

async function loadStore() {
  vi.resetModules();
  const module = await import('@/features/workspace/useAppStore');
  return module.useAppStore;
}

afterEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  delete document.documentElement.dataset.density;
  vi.resetModules();
});

describe('useAppStore preference persistence', () => {
  it('restores theme, density and scope from localStorage', async () => {
    localStorage.setItem('cip.theme', 'dark');
    localStorage.setItem('cip.density', 'compact');
    localStorage.setItem('cip.scope', 'Project');

    const useAppStore = await loadStore();

    expect(useAppStore.getState().theme).toBe('dark');
    expect(useAppStore.getState().density).toBe('compact');
    expect(useAppStore.getState().scope).toBe('Project');
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.dataset.density).toBe('compact');
  });

  it('persists scope changes for the next session', async () => {
    const useAppStore = await loadStore();

    useAppStore.getState().setScope('Focused');

    expect(useAppStore.getState().scope).toBe('Focused');
    expect(localStorage.getItem('cip.scope')).toBe('Focused');

    const reloaded = await loadStore();
    expect(reloaded.getState().scope).toBe('Focused');
  });

  it('falls back to safe defaults when persisted values are invalid', async () => {
    localStorage.setItem('cip.theme', 'sepia');
    localStorage.setItem('cip.density', 'huge');
    localStorage.setItem('cip.scope', 'Tenant');

    const useAppStore = await loadStore();

    expect(useAppStore.getState().theme).toBe('light');
    expect(useAppStore.getState().density).toBe('comfortable');
    expect(useAppStore.getState().scope).toBe('Open');
  });
});
