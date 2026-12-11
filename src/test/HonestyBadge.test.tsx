import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HonestyBadge, type HonestyBadgeVariant } from '@/components/common/HonestyBadge';

const VARIANTS: HonestyBadgeVariant[] = [
  'Derived',
  'Estimate',
  'AI synthesis',
  'Source verbatim',
  'Conflict',
  'Stale',
  'Licensed',
  'Approval required',
];

describe('HonestyBadge (FE-3.3)', () => {
  it.each(VARIANTS)('renders the %s honesty label', (variant) => {
    render(<HonestyBadge variant={variant} />);

    expect(screen.getByText(variant)).toBeInTheDocument();
  });
});
