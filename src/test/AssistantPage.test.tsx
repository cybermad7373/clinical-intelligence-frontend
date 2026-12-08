import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { CitationText } from '@/components/citations/CitationText';
import { AssistantPage } from '@/features/assistant/AssistantPage';
import { server } from '@/mocks/server';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

function renderAssistant() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AssistantPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('AssistantPage (FE-3.1 / FE-3.2 / FE-3.3)', () => {
  it('streams SSE events, renders clickable citation chips, trace panel, and artifact table', async () => {
    renderAssistant();

    const input = screen.getByLabelText(/Ask a clinical intelligence question/i);
    fireEvent.change(input, { target: { value: 'targeted therapy solid tumors' } });
    fireEvent.click(screen.getByRole('button', { name: /send/i }));

    expect(
      await screen.findByText(/Phase 3 randomized evidence supports biomarker-selected/i)
    ).toBeInTheDocument();

    const refChip = screen.getByRole('button', { name: /Inspect citation 38412019/i });
    fireEvent.click(refChip);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    expect(await screen.findByText(/PMC10984321/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /close publication details/i }));

    const traceTab = screen.getByRole('tab', { name: /Trace \(2\)/i });
    fireEvent.mouseDown(traceTab);
    fireEvent.click(traceTab);
    expect(await screen.findByText(/s02_literature:search_pubmed/i)).toBeInTheDocument();

    const canvasTab = screen.getByRole('tab', { name: /Canvas \(1\)/i });
    fireEvent.mouseDown(canvasTab);
    fireEvent.click(canvasTab);
    expect(await screen.findByText(/Retrieved Literature Summary/i)).toBeInTheDocument();
  });

  it('preserves partial answer on SSE error event and retries only the failed source', async () => {
    renderAssistant();

    const input = screen.getByLabelText(/Ask a clinical intelligence question/i);
    fireEvent.change(input, { target: { value: 'partial test query' } });
    fireEvent.click(screen.getByRole('button', { name: /send/i }));

    expect(await screen.findByText(/Partial evidence returned/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Phase 3 randomized evidence supports biomarker-selected/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /retry failed source/i }));

    await waitFor(() => {
      expect(screen.queryByText(/Partial evidence returned/i)).not.toBeInTheDocument();
    });
  });

  it('handles HTTP 429 ProblemDetails cleanly without crashing', async () => {
    renderAssistant();

    const input = screen.getByLabelText(/Ask a clinical intelligence question/i);
    fireEvent.change(input, { target: { value: 'fatal' } });
    fireEvent.click(screen.getByRole('button', { name: /send/i }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/Upstream source rate limit reached/i)).toBeInTheDocument();
    expect(screen.getByText(/mock-trace-sse-429/i)).toBeInTheDocument();
  });

  it('marks unresolved citation keys instead of fabricating clickable links', () => {
    const onSelect = vi.fn();
    render(
      <CitationText
        text="Claim with [ref:99999999] reference."
        citations={{}}
        onSelectCitation={onSelect}
      />
    );

    expect(screen.getByText('[unresolved:99999999]')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
