const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface HealthResponse {
  status: 'ok' | 'degraded' | 'unavailable';
  service: string;
  mcp?: Record<string, string>;
}

export interface ApiCallOptions extends RequestInit {
  onColdStart?: () => void;
  coldStartThresholdMs?: number;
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
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchInit,
      headers: {
        'Content-Type': 'application/json',
        ...fetchInit.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    return (await response.json()) as T;
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}
