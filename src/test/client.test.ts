import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiFetch, ApiError, getApiBaseUrl, getHealth } from '@/services/api/client';

const fetchMock = vi.fn();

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

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('apiFetch', () => {
  it('calls the configured API base URL and parses JSON', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ status: 'ok' }));

    const result = await apiFetch<{ status: string }>('/api/v1/health');

    expect(result).toEqual({ status: 'ok' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(`${getApiBaseUrl()}/api/v1/health`);
  });

  it('invokes onColdStart only after the five second threshold', async () => {
    vi.useFakeTimers();
    let resolveResponse: (response: Response) => void = () => undefined;
    fetchMock.mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveResponse = resolve;
        })
    );
    const onColdStart = vi.fn();

    const pending = getHealth({ onColdStart });

    await vi.advanceTimersByTimeAsync(4_999);
    expect(onColdStart).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(onColdStart).toHaveBeenCalledTimes(1);

    resolveResponse(jsonResponse({ status: 'ok', service: 'cip-backend' }));
    await expect(pending).resolves.toEqual({ status: 'ok', service: 'cip-backend' });
  });

  it('maps RFC 7807 problem details to ApiError', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          title: 'Service Unavailable',
          detail: 'MCP registry offline',
          trace_id: 'trace-123',
        },
        { status: 503, headers: { 'Content-Type': 'application/problem+json' } }
      )
    );

    const error = await apiFetch('/api/v1/health').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.status).toBe(503);
    expect(apiError.message).toBe('MCP registry offline');
    expect(apiError.problem?.trace_id).toBe('trace-123');
  });
});
