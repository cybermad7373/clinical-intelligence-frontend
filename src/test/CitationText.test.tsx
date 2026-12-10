import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CitationText } from '@/components/citations/CitationText';
import type { CitationRef } from '@/services/api/types';

const citations: Record<string, CitationRef> = {
  '38412019': {
    key: '38412019',
    pmid: '38412019',
    title: 'Targeted therapy trial',
    journal: 'New England Journal of Medicine',
    year: '2025',
    source_name: 'PubMed (s02_literature)',
  },
};

describe('CitationText (FE-3.2)', () => {
  it('renders plain prose and clickable resolved citation chips', () => {
    const onSelectCitation = vi.fn();

    render(
      <CitationText
        text="Phase 3 evidence supports targeted therapy [ref:38412019]."
        citations={citations}
        onSelectCitation={onSelectCitation}
      />
    );

    expect(screen.getByText(/Phase 3 evidence supports targeted therapy/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Inspect citation 38412019/ }));
    expect(onSelectCitation).toHaveBeenCalledWith('38412019');
  });

  it('marks unresolved keys instead of fabricating links', () => {
    render(<CitationText text="Claim [ref:99999999]" citations={{}} onSelectCitation={vi.fn()} />);

    expect(screen.getByText('[unresolved:99999999]')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('renders nothing for empty text', () => {
    const { container } = render(
      <CitationText text="" citations={{}} onSelectCitation={vi.fn()} />
    );

    expect(container).toBeEmptyDOMElement();
  });
});
