import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StrictMode } from 'react';
import { Link, MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { RouteMeta } from '@/app/RouteMeta';
import { BASE_TITLE, getRouteTitle } from '@/app/routeTitles';

describe('getRouteTitle (FE-4.3)', () => {
  it('maps known workspace routes', () => {
    expect(getRouteTitle('/')).toBe(BASE_TITLE);
    expect(getRouteTitle('/app/literature')).toBe(BASE_TITLE);
    expect(getRouteTitle('/search')).toBe('Literature Search · CIP');
    expect(getRouteTitle('/search/results')).toBe('Literature Search · CIP');
    expect(getRouteTitle('/assistant')).toBe('AI Assistant · CIP');
    expect(getRouteTitle('/about')).toBe('About & Guardrails · CIP');
  });

  it('falls back to the not-found title for unknown routes', () => {
    expect(getRouteTitle('/unknown')).toBe('Page not found · CIP');
  });
});

describe('RouteMeta (FE-4.3)', () => {
  beforeEach(() => {
    document.title = 'initial title';
  });

  it('sets the title on first render and focuses the heading on navigation', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <RouteMeta />
        <Link to="/search">Go to search</Link>
        <main id="main-content">
          <h1>Home heading</h1>
        </main>
      </MemoryRouter>
    );

    expect(document.title).toBe(BASE_TITLE);

    fireEvent.click(screen.getByRole('link', { name: 'Go to search' }));

    await waitFor(() => expect(document.title).toBe('Literature Search · CIP'));

    const heading = screen.getByRole('heading', { name: 'Home heading' });
    expect(heading).toHaveAttribute('tabindex', '-1');
    expect(heading).toHaveFocus();
  });

  it('does not move focus on the initial render when effects run twice in StrictMode', () => {
    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/']}>
          <RouteMeta />
          <main id="main-content">
            <h1>Home heading</h1>
          </main>
        </MemoryRouter>
      </StrictMode>
    );

    expect(screen.getByRole('heading', { name: 'Home heading' })).not.toHaveFocus();
  });
});
