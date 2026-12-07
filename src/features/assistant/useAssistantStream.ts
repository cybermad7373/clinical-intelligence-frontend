import { useCallback, useRef, useState } from 'react';
import { ApiError } from '@/services/api/client';
import { streamConversationMessage } from '@/services/api/sseClient';
import type {
  ArtifactPayload,
  AssistantSseEvent,
  CitationRef,
  PipelineStage,
  SseApprovalRequiredEvent,
  SsePlanEvent,
  SseTraceEvent,
  SseUsageEvent,
  ToolWarning,
} from '@/services/api/types';
import type { ScopeMode } from '@/features/workspace/useAppStore';

export type TurnStatus = 'streaming' | 'completed' | 'partial' | 'error';

export interface AssistantTurn {
  id: string;
  prompt: string;
  answerText: string;
  activeStage: PipelineStage | null;
  completedStages: PipelineStage[];
  plan: SsePlanEvent | null;
  traces: SseTraceEvent[];
  citations: Record<string, CitationRef>;
  artifacts: ArtifactPayload[];
  warnings: ToolWarning[];
  failedSources: string[];
  approvalRequired: SseApprovalRequiredEvent | null;
  usage: SseUsageEvent | null;
  status: TurnStatus;
  errorMessage: string | null;
  traceId: string | null;
  lastEventId?: string;
}

function createTurn(prompt: string): AssistantTurn {
  return {
    id: `turn-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    prompt,
    answerText: '',
    activeStage: 'Understand',
    completedStages: [],
    plan: null,
    traces: [],
    citations: {},
    artifacts: [],
    warnings: [],
    failedSources: [],
    approvalRequired: null,
    usage: null,
    status: 'streaming',
    errorMessage: null,
    traceId: null,
  };
}

function applyEvent(
  turn: AssistantTurn,
  event: AssistantSseEvent,
  eventId?: string
): AssistantTurn {
  const next: AssistantTurn = {
    ...turn,
    lastEventId: eventId ?? turn.lastEventId,
  };

  switch (event.type) {
    case 'stage': {
      next.activeStage = event.data.stage;
      if (event.data.status === 'completed' && !next.completedStages.includes(event.data.stage)) {
        next.completedStages = [...next.completedStages, event.data.stage];
      }
      return next;
    }
    case 'plan':
      next.plan = event.data;
      return next;
    case 'trace':
      next.traces = [...next.traces, event.data];
      return next;
    case 'token':
      next.answerText = `${next.answerText}${event.data.delta}`;
      return next;
    case 'citation':
      next.citations = {
        ...next.citations,
        [event.data.citation.key]: event.data.citation,
      };
      return next;
    case 'artifact':
      next.artifacts = [...next.artifacts, event.data.artifact];
      return next;
    case 'warning':
      next.warnings = [...next.warnings, event.data];
      return next;
    case 'approval_required':
      next.approvalRequired = event.data;
      return next;
    case 'usage':
      next.usage = event.data;
      return next;
    case 'error': {
      const source = event.data.source;
      if (source && !next.failedSources.includes(source)) {
        next.failedSources = [...next.failedSources, source];
      }
      next.warnings = [
        ...next.warnings,
        {
          code: event.data.code,
          source: event.data.source,
          message: event.data.message,
        },
      ];
      next.traceId = event.data.trace_id ?? next.traceId;
      // Keep partial state rather than clearing already-streamed tokens/citations
      next.status = next.answerText.length > 0 ? 'partial' : 'error';
      if (!next.answerText) {
        next.errorMessage = event.data.message;
      }
      return next;
    }
    case 'done':
      next.traceId = event.data.trace_id ?? next.traceId;
      if (event.data.failed_sources?.length) {
        next.failedSources = Array.from(
          new Set([...next.failedSources, ...event.data.failed_sources])
        );
      }
      next.status = event.data.partial || next.failedSources.length > 0 ? 'partial' : 'completed';
      return next;
    default:
      return next;
  }
}

export function useAssistantStream(conversationId = 'conv-default') {
  const [turns, setTurns] = useState<AssistantTurn[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [coldStart, setColdStart] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const runStream = useCallback(
    async (
      prompt: string,
      scope: ScopeMode,
      options: { turnId?: string; retrySource?: string; lastEventId?: string } = {}
    ) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const targetTurnId = options.turnId ?? createTurn(prompt).id;

      if (!options.turnId) {
        const freshTurn: AssistantTurn = { ...createTurn(prompt), id: targetTurnId };
        setTurns((prev) => [...prev, freshTurn]);
      } else {
        setTurns((prev) =>
          prev.map((t) =>
            t.id === targetTurnId
              ? {
                  ...t,
                  status: 'streaming',
                  errorMessage: null,
                  warnings: [],
                  failedSources: [],
                }
              : t
          )
        );
      }

      setIsStreaming(true);
      setColdStart(false);

      try {
        await streamConversationMessage({
          conversationId,
          message: prompt,
          scope,
          retrySource: options.retrySource,
          lastEventId: options.lastEventId,
          signal: controller.signal,
          onColdStart: () => setColdStart(true),
          onEvent: (event, eventId) => {
            setTurns((prev) =>
              prev.map((t) => (t.id === targetTurnId ? applyEvent(t, event, eventId) : t))
            );
          },
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setTurns((prev) =>
            prev.map((t) =>
              t.id === targetTurnId
                ? {
                    ...t,
                    status: t.answerText ? 'partial' : 'error',
                    errorMessage: t.answerText ? null : 'Stream cancelled by user.',
                  }
                : t
            )
          );
          return;
        }

        const traceId = err instanceof ApiError ? (err.problem?.trace_id ?? null) : null;
        const message = err instanceof Error ? err.message : 'Unable to stream assistant response.';

        setTurns((prev) =>
          prev.map((t) =>
            t.id === targetTurnId
              ? {
                  ...t,
                  status: t.answerText ? 'partial' : 'error',
                  errorMessage: message,
                  traceId: traceId ?? t.traceId,
                }
              : t
          )
        );
      } finally {
        setIsStreaming(false);
        setColdStart(false);
      }
    },
    [conversationId]
  );

  const sendMessage = useCallback(
    async (prompt: string, scope: ScopeMode) => {
      const trimmed = prompt.trim();
      if (!trimmed || isStreaming) return;
      await runStream(trimmed, scope);
    },
    [isStreaming, runStream]
  );

  const retryFailedSource = useCallback(
    async (turnId: string, scope: ScopeMode, source?: string) => {
      const target = turns.find((t) => t.id === turnId);
      if (!target || isStreaming) return;
      await runStream(target.prompt, scope, {
        turnId,
        retrySource: source ?? target.failedSources[0] ?? 'failed_source',
        lastEventId: target.lastEventId,
      });
    },
    [isStreaming, runStream, turns]
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return {
    turns,
    isStreaming,
    coldStart,
    sendMessage,
    retryFailedSource,
    cancel,
  };
}
