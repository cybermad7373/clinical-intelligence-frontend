import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ArtifactCanvas } from '@/components/chat/ArtifactCanvas';
import type { ArtifactPayload } from '@/services/api/types';

const tableArtifact: ArtifactPayload = {
  id: 'art-1',
  kind: 'table',
  title: 'Retrieved Literature Summary',
  columns: ['PMID', 'Year'],
  rows: [
    { PMID: '38412019', Year: '2025' },
    { PMID: '37904512', Year: null },
  ],
};

describe('ArtifactCanvas (FE-3.2)', () => {
  it('renders the empty hint when no artifacts exist', () => {
    render(<ArtifactCanvas artifacts={[]} />);

    expect(
      screen.getByText(/Structured tables and JSON fallback canvases render here/)
    ).toBeInTheDocument();
  });

  it('renders table artifacts and falls back to Not reported for empty cells', () => {
    render(<ArtifactCanvas artifacts={[tableArtifact]} />);

    expect(screen.getByRole('columnheader', { name: 'PMID' })).toBeInTheDocument();
    expect(screen.getByText('38412019')).toBeInTheDocument();
    expect(screen.getByText('Not reported')).toBeInTheDocument();
  });

  it('renders a JSON fallback for unknown artifact kinds', () => {
    const { container } = render(
      <ArtifactCanvas
        artifacts={[{ id: 'art-2', kind: 'json', title: 'Payload', data: { ok: true } }]}
      />
    );

    expect(screen.getByRole('heading', { name: 'Payload' })).toBeInTheDocument();
    expect(container.querySelector('pre')?.textContent).toContain('"ok": true');
  });
});
