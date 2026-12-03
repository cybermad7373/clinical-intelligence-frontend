import { act, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HomePage } from '@/features/workspace/HomePage';

const fetchMock = vi.fn();

const HEALTH_PAYLOAD = {
  status: 'ok',
  service: 'cip-backend',
  version: '0.1.0',
  mcp: { 's02-literature': 'ok' },
};

function jsonResponse(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });
}

function renderHome() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('HealthStatusWidget', () => {
  it('shows the operational status and MCP server health after a successful health call', async () => {
    fetchMock.mockResolvedValue(jsonResponse(HEALTH_PAYLOAD));

    renderHome();

    expect(await screen.findByText('Operational')).toBeInTheDocument();
    expect(screen.getByText('cip-backend')).toBeInTheDocument();
    expect(screen.getByText('s02-literature · ok')).toBeInTheDocument();
  });

  it('shows "Waking the server" when the health call takes longer than five seconds', async () => {
    vi.useFakeTimers();
    let resolveResponse: (response: Response) => void = () => undefined;
    fetchMock.mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveResponse = resolve;
        })
    );

    renderHome();
    expect(screen.getByText('Checking…')).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5_000);
    });
    expect(screen.getByText('Waking the server')).toBeInTheDocument();

    await act(async () => {
      resolveResponse(jsonResponse(HEALTH_PAYLOAD));
      await vi.runAllTimersAsync();
    });
    expect(screen.getByText('Operational')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('shows unreachable when the health call fails and recovers on retry', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Failed to fetch'));
    fetchMock.mockResolvedValueOnce(jsonResponse(HEALTH_PAYLOAD));

    renderHome();

    expect(await screen.findByText('Unreachable')).toBeInTheDocument();
    expect(screen.getByText('Failed to fetch')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /recheck backend status/i }));

    expect(await screen.findByText('Operational')).toBeInTheDocument();
  });
});
