/**
 * Canonical frontend API & SSE contracts aligned to TRD §7.4 and §8.
 * Until BE-1.2 publishes openapi.yaml and S1 client generation runs, these types
 * mirror the agreed envelope and endpoint contracts.
 */

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  trace_id?: string;
  [key: string]: unknown;
}

export interface Provenance {
  source_name: string;
  source_record_id?: string | null;
  source_url?: string | null;
  retrieved_at: string;
  source_updated_at?: string | null;
  license_class?: string | null;
  payload_sha256?: string | null;
}

export interface Derivation {
  method: string | null;
  inputs: string[];
  formula_ref: string | null;
  confidence: number | null;
}

export interface ToolWarning {
  code: string;
  message: string;
  source?: string | null;
}

export interface ToolEnvelope<T> {
  data: T;
  provenance: Provenance | null;
  derivation: Derivation | null;
  warnings: ToolWarning[];
  partial: boolean;
  failed_sources?: string[];
}

export interface HealthResponse {
  status: 'ok' | 'degraded' | 'unavailable';
  service: string;
  version?: string;
  mcp?: Record<string, string>;
  checked_at?: string;
}

export interface PublicationRecord {
  pmid: string;
  title: string;
  authors: string[];
  journal: string | null;
  year: string | null;
  pubType: string | null;
  doi?: string | null;
  pmcid?: string | null;
  abstract?: string | null;
  meshTerms: string[];
  oaUrl?: string | null;
  provenance?: Provenance | null;
  stale?: boolean;
  licensed?: boolean;
}

export interface LiteratureSearchParams {
  q: string;
  fromYear?: string;
  toYear?: string;
  pubType?: string;
  page?: number;
  pageSize?: number;
  cursor?: string;
}

export interface LiteratureSearchResultData {
  items: PublicationRecord[];
  total: number;
  page: number;
  page_size: number;
  next_cursor?: string | null;
  query_echo?: string;
}

export type LiteratureSearchResponse = ToolEnvelope<LiteratureSearchResultData>;
export type PublicationDetailResponse = ToolEnvelope<PublicationRecord>;

export type PipelineStage = 'Understand' | 'Plan' | 'Retrieve' | 'Verify' | 'Write';

export interface SseStageEvent {
  stage: PipelineStage;
  status: 'started' | 'completed' | 'failed';
  detail?: string;
}

export interface SsePlanStep {
  id: string;
  server: string;
  tool: string;
  description: string;
  status: 'planned' | 'running' | 'completed' | 'failed' | 'excluded';
}

export interface SsePlanEvent {
  plan_id: string;
  route: string;
  steps: SsePlanStep[];
}

export interface SseTraceEvent {
  call_id: string;
  server: string;
  tool: string;
  status: 'ok' | 'partial' | 'error';
  duration_ms: number | null;
  record_count: number | null;
  error_code?: string | null;
  message?: string | null;
}

export interface SseTokenEvent {
  delta: string;
}

export interface CitationRef {
  key: string;
  pmid?: string | null;
  title: string;
  journal?: string | null;
  year?: string | null;
  source_name: string;
  url?: string | null;
  snippet?: string | null;
  license_class?: string | null;
  stale?: boolean;
}

export interface SseCitationEvent {
  citation: CitationRef;
}

export interface ArtifactPayload {
  id: string;
  kind: 'table' | 'json' | string;
  title: string;
  columns?: string[];
  rows?: Array<Record<string, unknown>>;
  data?: unknown;
  derivation?: Derivation | null;
}

export interface SseArtifactEvent {
  artifact: ArtifactPayload;
}

export interface SseWarningEvent {
  code: string;
  message: string;
  source?: string | null;
}

export interface SseApprovalRequiredEvent {
  approval_id: string;
  tool: string;
  server: string;
  summary: string;
  payload_preview: Record<string, unknown>;
  payload_sha256: string;
  reversible: boolean;
}

export interface SseUsageEvent {
  prompt_tokens: number;
  completion_tokens: number;
  model?: string;
  estimated_cost_usd?: number | null;
}

export interface SseDoneEvent {
  conversation_id: string;
  message_id: string;
  trace_id?: string | null;
  partial: boolean;
  failed_sources?: string[];
}

export interface SseErrorEvent {
  code: string;
  message: string;
  source?: string | null;
  trace_id?: string | null;
  retryable: boolean;
}

export type AssistantSseEvent =
  | { type: 'stage'; data: SseStageEvent }
  | { type: 'plan'; data: SsePlanEvent }
  | { type: 'trace'; data: SseTraceEvent }
  | { type: 'token'; data: SseTokenEvent }
  | { type: 'citation'; data: SseCitationEvent }
  | { type: 'artifact'; data: SseArtifactEvent }
  | { type: 'warning'; data: SseWarningEvent }
  | { type: 'approval_required'; data: SseApprovalRequiredEvent }
  | { type: 'usage'; data: SseUsageEvent }
  | { type: 'done'; data: SseDoneEvent }
  | { type: 'error'; data: SseErrorEvent };
