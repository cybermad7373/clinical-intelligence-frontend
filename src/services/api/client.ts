import type {
  HealthResponse,
  LiteratureSearchParams,
  LiteratureSearchResponse,
  ProblemDetails,
  PublicationDetailResponse,
} from '@/services/api/types';

export type {
  ArtifactPayload,
  AssistantSseEvent,
  CitationRef,
  Derivation,
  HealthResponse,
  LiteratureSearchParams,
  LiteratureSearchResponse,
  LiteratureSearchResultData,
  PipelineStage,
  ProblemDetails,
  Provenance,
  PublicationDetailResponse,
  PublicationRecord,
  SseApprovalRequiredEvent,
  SseArtifactEvent,
  SseCitationEvent,
  SseDoneEvent,
  SseErrorEvent,
  SsePlanEvent,
  SsePlanStep,
  SseStageEvent,
  SseTokenEvent,
  SseTraceEvent,
  SseUsageEvent,
  SseWarningEvent,
  ToolEnvelope,
  ToolWarning,
} from '@/services/api/types';

const API_BASE_URL = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000');

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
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

export interface ApiCallOptions extends RequestInit {
  onColdStart?: () => void;
  coldStartThresholdMs?: number;
}

export interface HealthCallOptions {
  signal?: AbortSignal;
  onColdStart?: () => void;
  coldStartThresholdMs?: number;
}

export async function parseProblemDetails(response: Response): Promise<ProblemDetails | undefined> {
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

export async function searchLiterature(
  params: LiteratureSearchParams,
  options: HealthCallOptions = {}
): Promise<LiteratureSearchResponse> {
  const searchParams = new URLSearchParams();
  if (params.q.trim()) searchParams.set('q', params.q.trim());
  if (params.fromYear?.trim()) searchParams.set('from_year', params.fromYear.trim());
  if (params.toYear?.trim()) searchParams.set('to_year', params.toYear.trim());
  if (params.pubType && params.pubType !== 'All') searchParams.set('pub_type', params.pubType);
  if (params.page !== undefined) searchParams.set('page', String(params.page));
  if (params.pageSize !== undefined) searchParams.set('page_size', String(params.pageSize));
  if (params.cursor) searchParams.set('cursor', params.cursor);

  const query = searchParams.toString();
  const path = query ? `/api/v1/explore/literature?${query}` : '/api/v1/explore/literature';

  return apiFetch<LiteratureSearchResponse>(path, {
    method: 'GET',
    signal: options.signal,
    onColdStart: options.onColdStart,
    coldStartThresholdMs: options.coldStartThresholdMs,
  });
}

export async function getPublication(
  pmid: string,
  options: HealthCallOptions = {}
): Promise<PublicationDetailResponse> {
  return apiFetch<PublicationDetailResponse>(
    `/api/v1/explore/literature/${encodeURIComponent(pmid)}`,
    {
      method: 'GET',
      signal: options.signal,
      onColdStart: options.onColdStart,
      coldStartThresholdMs: options.coldStartThresholdMs,
    }
  );
}

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}
