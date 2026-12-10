import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

function Broken(): ReactNode {
  throw new Error('render failure');
}

describe('ErrorBoundary (FE-4.3)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders a safe fallback when a child throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: 'Reload workspace' })).toBeInTheDocument();
    expect(screen.queryByText('render failure')).not.toBeInTheDocument();
  });

  it('renders children when no error is thrown', () => {
    render(
      <ErrorBoundary>
        <p>All good</p>
      </ErrorBoundary>
    );

    expect(screen.getByText('All good')).toBeInTheDocument();
  });
});
