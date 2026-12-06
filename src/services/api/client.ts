const API_BASE_URL = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000');

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  trace_id?: string;
  [key: string]: unknown;
}

/**
 * RFC 7807 problem-details error returned by the backend for non-2xx responses.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly problem?: ProblemDetails;

  constructor(status: number, message: string, problem?: ProblemDetails) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.problem = problem;
  }
}

export interface HealthResponse {
  status: 'ok' | 'degraded' | 'unavailable';
  service: string;
  version?: string;
  mcp?: Record<string, string>;
  checked_at?: string;
}

export interface ApiCallOptions extends RequestInit {
  onColdStart?: () => void;
  coldStartThresholdMs?: number;
}

export interface HealthCallOptions {
  signal?: AbortSignal;
  onColdStart?: () => void;
  coldStartThresholdMs?: number;
}

async function parseProblemDetails(response: Response): Promise<ProblemDetails | undefined> {
  try {
    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('json')) {
      return undefined;
    }
    return (await response.json()) as ProblemDetails;
  } catch {
    return undefined;
  }
}

/**
 * Fetch wrapper configured with VITE_API_BASE_URL and P0 cold-start detection (>5s).
 * Never embeds credentials or calls external clinical sources directly.
 */
export async function apiFetch<T>(path: string, options: ApiCallOptions = {}): Promise<T> {
  const { onColdStart, coldStartThresholdMs = 5000, ...fetchInit } = options;
  let timer: ReturnType<typeof setTimeout> | undefined;

  if (onColdStart) {
    timer = setTimeout(onColdStart, coldStartThresholdMs);
  }

  try {
    const headers = new Headers(fetchInit.headers);
    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json');
    }
    if (fetchInit.body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchInit,
      headers,
    });

    if (!response.ok) {
      const problem = await parseProblemDetails(response);
      const message =
        problem?.detail ?? problem?.title ?? `API request failed with status ${response.status}`;
      throw new ApiError(response.status, message, problem);
    }

    return (await response.json()) as T;
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

export async function getHealth(options: HealthCallOptions = {}): Promise<HealthResponse> {
  return apiFetch<HealthResponse>('/api/v1/health', {
    method: 'GET',
    signal: options.signal,
    onColdStart: options.onColdStart,
    coldStartThresholdMs: options.coldStartThresholdMs,
  });
}

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}
