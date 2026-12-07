import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, getApiBaseUrl } from '@/services/api/client';
import { parseSseFrame, streamConversationMessage } from '@/services/api/sseClient';

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('sseClient', () => {
  it('parses valid SSE frames and ignores unknown event types', () => {
    const parsed = parseSseFrame('id: 42\nevent: token\ndata: {"delta":"Hello "}');
    expect(parsed).toEqual({
      id: '42',
      event: { type: 'token', data: { delta: 'Hello ' } },
    });

    expect(parseSseFrame('event: unknown_event\ndata: {}')).toBeNull();
  });

  it('sends Idempotency-Key and Last-Event-ID headers and streams events', async () => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encoder.encode('id: 1\nevent: stage\ndata: {"stage":"Understand","status":"started"}\n\n')
        );
        controller.enqueue(encoder.encode('id: 2\nevent: token\ndata: {"delta":"Evidence"}\n\n'));
        controller.close();
      },
    });

    fetchMock.mockResolvedValue(
      new Response(stream, {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      })
    );

    const events: string[] = [];
    await streamConversationMessage({
      conversationId: 'conv-1',
      message: 'test',
      scope: 'Open',
      idempotencyKey: 'idem-123',
      lastEventId: '0',
      onEvent: (evt) => events.push(evt.type),
    });

    expect(events).toEqual(['stage', 'token']);
    expect(fetchMock).toHaveBeenCalledWith(
      `${getApiBaseUrl()}/api/v1/conversations/conv-1/messages`,
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Idempotency-Key': 'idem-123',
          'Last-Event-ID': '0',
        }),
      })
    );
  });

  it('throws ApiError on non-2xx problem+json responses', async () => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          title: 'Rate Limited',
          detail: 'Too many concurrent streams',
          trace_id: 'trace-sse-1',
        }),
        {
          status: 429,
          headers: { 'Content-Type': 'application/problem+json' },
        }
      )
    );

    const err = await streamConversationMessage({
      conversationId: 'conv-1',
      message: 'test',
      scope: 'Open',
      onEvent: () => undefined,
    }).catch((caught: unknown) => caught);

    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).problem?.trace_id).toBe('trace-sse-1');
  });
});
