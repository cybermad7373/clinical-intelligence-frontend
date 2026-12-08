import { ApiError, getApiBaseUrl, parseProblemDetails } from '@/services/api/client';
import type { AssistantSseEvent } from '@/services/api/types';

export interface StreamConversationParams {
  conversationId: string;
  message: string;
  scope: 'Open' | 'Focused' | 'Project';
  idempotencyKey?: string;
  lastEventId?: string;
  retrySource?: string;
  excludeSources?: string[];
  signal?: AbortSignal;
  coldStartThresholdMs?: number;
  onColdStart?: () => void;
  onEvent: (event: AssistantSseEvent, eventId?: string) => void;
}

const KNOWN_EVENTS = new Set<AssistantSseEvent['type']>([
  'stage',
  'plan',
  'trace',
  'token',
  'citation',
  'artifact',
  'warning',
  'approval_required',
  'usage',
  'done',
  'error',
]);

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cip-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

/**
 * Parses a single raw SSE frame into event name, id, and JSON payload.
 */
export function parseSseFrame(rawFrame: string): { event: AssistantSseEvent; id?: string } | null {
  const lines = rawFrame.split(/\r?\n/);
  let eventName = 'message';
  let eventId: string | undefined;
  const dataLines: string[] = [];

  for (const line of lines) {
    if (!line || line.startsWith(':')) {
      continue;
    }
    const colonIdx = line.indexOf(':');
    const field = colonIdx === -1 ? line : line.slice(0, colonIdx);
    const rawValue = colonIdx === -1 ? '' : line.slice(colonIdx + 1);
    const value = rawValue.startsWith(' ') ? rawValue.slice(1) : rawValue;

    if (field === 'event') {
      eventName = value;
    } else if (field === 'id') {
      eventId = value;
    } else if (field === 'data') {
      dataLines.push(value);
    }
  }

  if (dataLines.length === 0) {
    return null;
  }

  if (!KNOWN_EVENTS.has(eventName as AssistantSseEvent['type'])) {
    return null;
  }

  try {
    const parsed = JSON.parse(dataLines.join('\n')) as unknown;
    return {
      event: {
        type: eventName,
        data: parsed,
      } as AssistantSseEvent,
      id: eventId,
    };
  } catch {
    return null;
  }
}

/**
 * Streams assistant synthesis events from POST /api/v1/conversations/{id}/messages.
 * Uses fetch ReadableStream because EventSource only supports GET.
 */
export async function streamConversationMessage(params: StreamConversationParams): Promise<void> {
  const {
    conversationId,
    message,
    scope,
    idempotencyKey = createIdempotencyKey(),
    lastEventId,
    retrySource,
    excludeSources,
    signal,
    coldStartThresholdMs = 5000,
    onColdStart,
    onEvent,
  } = params;

  let timer: ReturnType<typeof setTimeout> | undefined;
  if (onColdStart) {
    timer = setTimeout(onColdStart, coldStartThresholdMs);
  }

  try {
    const headers: Record<string, string> = {
      Accept: 'text/event-stream',
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    };
    if (lastEventId) {
      headers['Last-Event-ID'] = lastEventId;
    }

    const response = await fetch(
      `${getApiBaseUrl()}/api/v1/conversations/${encodeURIComponent(conversationId)}/messages`,
      {
        method: 'POST',
        headers,
        signal,
        body: JSON.stringify({
          message,
          scope,
          retry_source: retrySource ?? null,
          exclude_sources: excludeSources ?? [],
        }),
      }
    );

    if (timer) {
      clearTimeout(timer);
      timer = undefined;
    }

    if (!response.ok) {
      const problem = await parseProblemDetails(response);
      const errMessage =
        problem?.detail ?? problem?.title ?? `Stream request failed with status ${response.status}`;
      throw new ApiError(response.status, errMessage, problem);
    }

    if (!response.body) {
      throw new Error('Streaming response body is unavailable.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() ?? '';

      for (const frame of frames) {
        if (!frame.trim()) continue;
        const parsed = parseSseFrame(frame);
        if (parsed) {
          onEvent(parsed.event, parsed.id);
        }
      }
    }

    const remainder = buffer + decoder.decode();
    if (remainder.trim()) {
      const parsed = parseSseFrame(remainder);
      if (parsed) {
        onEvent(parsed.event, parsed.id);
      }
    }
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}
