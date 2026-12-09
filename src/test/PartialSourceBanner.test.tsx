import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PartialSourceBanner } from '@/components/common/PartialSourceBanner';
import type { ToolWarning } from '@/services/api/types';

const warnings: ToolWarning[] = [
  {
    code: 'Partial',
    source: 'pmc_oa_bioc',
    message: 'Full-text enrichment timed out.',
  },
];

describe('PartialSourceBanner (FE-3.3)', () => {
  it('renders nothing when there is no partial state', () => {
    const { container } = render(<PartialSourceBanner />);

    expect(container).toBeEmptyDOMElement();
  });

  it('keeps warnings and failed sources visible with a retry action', () => {
    const onRetry = vi.fn();

    render(
      <PartialSourceBanner warnings={warnings} failedSources={['pmc_oa_bioc']} onRetry={onRetry} />
    );

    expect(screen.getByText('Partial evidence returned')).toBeInTheDocument();
    expect(screen.getByText(/Full-text enrichment timed out/)).toBeInTheDocument();
    expect(screen.getByText('pmc_oa_bioc')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Retry failed source/ }));
    expect(onRetry).toHaveBeenCalledWith('pmc_oa_bioc');
  });

  it('disables the retry action while a retry is in flight', () => {
    render(
      <PartialSourceBanner
        warnings={warnings}
        failedSources={['pmc_oa_bioc']}
        onRetry={vi.fn()}
        isRetrying
      />
    );

    expect(screen.getByRole('button', { name: /Retrying…/ })).toBeDisabled();
  });
});
