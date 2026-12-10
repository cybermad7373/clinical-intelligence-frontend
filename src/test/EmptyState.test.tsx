import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EmptyState } from '@/components/common/EmptyState';

describe('EmptyState (FE-4.3)', () => {
  it('renders the title and description with a working action', () => {
    const onAction = vi.fn();
    render(
      <EmptyState
        title="No records returned"
        description="Broaden the query or reset the filters."
        actionLabel="Reset filters"
        onAction={onAction}
      />
    );

    expect(screen.getByText('No records returned')).toBeInTheDocument();
    expect(screen.getByText('Broaden the query or reset the filters.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('renders only the copy when no action handler is provided', () => {
    render(<EmptyState title="No records returned" description="Try again later." />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
