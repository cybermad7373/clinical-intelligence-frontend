import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { SearchPage } from '@/features/literature/SearchPage';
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

function renderSearch() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <SearchPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('SearchPage (FE-2.1 / FE-2.2 / FE-2.3)', () => {
  it('loads literature results and supports pagination', async () => {
    renderSearch();

    expect(await screen.findByText(/7 records found/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Page 1 of 2/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /next/i }));

    expect((await screen.findAllByText(/Page 2 of 2/i)).length).toBeGreaterThan(0);
    expect(screen.getByText(/Adaptive Platform Designs/i)).toBeInTheDocument();
  });

  it('filters by query and shows empty state with reset option', async () => {
    renderSearch();
    await screen.findByText(/7 records found/i);

    const searchInput = screen.getByPlaceholderText(/search by keyword/i);
    fireEvent.change(searchInput, { target: { value: 'zzzznonexistent' } });
    fireEvent.submit(searchInput.closest('form')!);

    expect(
      await screen.findByText(/No publications match your current query or filters/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /reset all filters/i }));
    expect(await screen.findByText(/7 records found/i)).toBeInTheDocument();
  });

  it('displays partial source warning banner while preserving records', async () => {
    renderSearch();
    await screen.findByText(/7 records found/i);

    const searchInput = screen.getByPlaceholderText(/search by keyword/i);
    fireEvent.change(searchInput, { target: { value: 'partial' } });
    fireEvent.submit(searchInput.closest('form')!);

    expect(await screen.findByText(/Partial evidence returned/i)).toBeInTheDocument();
    expect(screen.getAllByText(/pmc_oa_bioc/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Phase 3 Randomized Trial/i)).toBeInTheDocument();
  });

  it('maps RFC 7807 error responses with trace_id and retry button', async () => {
    renderSearch();
    await screen.findByText(/7 records found/i);

    const searchInput = screen.getByPlaceholderText(/search by keyword/i);
    fireEvent.change(searchInput, { target: { value: 'error' } });
    fireEvent.submit(searchInput.closest('form')!);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
    expect(screen.getByText(/PubMed efetch adapter timed out/i)).toBeInTheDocument();
    expect(screen.getByText(/mock-trace-lit-503/i)).toBeInTheDocument();
  });
});
