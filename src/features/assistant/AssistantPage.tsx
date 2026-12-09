import { useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { BookOpen, RotateCw, Send, Square } from 'lucide-react';
import { ArtifactCanvas } from '@/components/chat/ArtifactCanvas';
import { TracePanel } from '@/components/chat/TracePanel';
import { CitationText } from '@/components/citations/CitationText';
import { HonestyBadge } from '@/components/common/HonestyBadge';
import { NotReported } from '@/components/common/NotReported';
import { PartialSourceBanner } from '@/components/common/PartialSourceBanner';
import { PublicationDrawer } from '@/components/papers/PublicationDrawer';
import { useAssistantStream } from '@/features/assistant/useAssistantStream';
import { useAppStore } from '@/features/workspace/useAppStore';

const PIPELINE_STAGES = ['Understand', 'Plan', 'Retrieve', 'Verify', 'Write'] as const;

const SUGGESTED_PROMPTS = [
  'What Phase 3 randomized evidence exists for targeted therapy in relapsed solid tumors?',
  'Summarize immunotherapy sequencing meta-analyses in NSCLC with citations.',
];

export function AssistantPage() {
  const scope = useAppStore((s) => s.scope);
  const [prompt, setPrompt] = useState('');
  const [selectedCitationKey, setSelectedCitationKey] = useState<string | null>(null);
  const { turns, isStreaming, coldStart, sendMessage, retryFailedSource, cancel } =
    useAssistantStream();

  const latestTurn = turns[turns.length - 1] ?? null;
  const activeStage = latestTurn?.activeStage ?? null;
  const completedStages = latestTurn?.completedStages ?? [];
  const latestCitations = latestTurn ? Object.values(latestTurn.citations) : [];
  const selectedCitation =
    selectedCitationKey && latestTurn ? latestTurn.citations[selectedCitationKey] : null;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!prompt.trim() || isStreaming) return;
    const nextPrompt = prompt;
    setPrompt('');
    void sendMessage(nextPrompt, scope);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">AI Assistant</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Citation-locked SSE synthesis · Scope hint:{' '}
            <span className="font-mono font-medium">{scope}</span>
          </p>
        </div>
        <HonestyBadge variant="AI synthesis" />
      </div>

      <nav
        aria-label="Orchestration stage progress"
        className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
      >
        {PIPELINE_STAGES.map((stage, idx) => {
          const isCurrent = stage === activeStage && isStreaming;
          const isCompleted = completedStages.includes(stage);
          return (
            <div key={stage} className="flex items-center gap-2">
              <span
                aria-current={isCurrent ? 'step' : undefined}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  isCurrent
                    ? 'bg-clinical-600 text-white'
                    : isCompleted
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {idx + 1}. {stage}
              </span>
            </div>
          );
        })}
      </nav>

      <div className="grid gap-4 lg:grid-cols-3">
        <section
          aria-label="Conversation workspace"
          className="cip-card-pad flex min-h-[400px] flex-col justify-between rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-2"
        >
          <div className="space-y-4">
            {turns.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-300 p-5 dark:border-slate-700">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Ask a clinical research question
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Every factual claim requires a resolvable citation key from backend-orchestrated
                  MCP sources. Unresolved citations are flagged or stripped.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SUGGESTED_PROMPTS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setPrompt(suggestion)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs text-slate-700 hover:border-clinical-500 hover:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {turns.map((turn) => (
              <div key={turn.id} className="space-y-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Query</p>
                  <p className="mt-1 text-slate-800 dark:text-slate-200">{turn.prompt}</p>
                </div>

                {coldStart && turn.status === 'streaming' && !turn.answerText && (
                  <p
                    role="status"
                    className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
                  >
                    Waking the server — free-tier cold start can take up to a minute.
                  </p>
                )}

                {(turn.warnings.length > 0 || turn.failedSources.length > 0) && (
                  <PartialSourceBanner
                    warnings={turn.warnings}
                    failedSources={turn.failedSources}
                    onRetry={(source) => void retryFailedSource(turn.id, scope, source)}
                    isRetrying={isStreaming}
                  />
                )}

                {turn.approvalRequired && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900 dark:border-red-900 dark:bg-red-950/60 dark:text-red-100">
                    <div className="flex items-center gap-2">
                      <HonestyBadge variant="Approval required" />
                      <span className="font-mono font-medium">
                        {turn.approvalRequired.server}.{turn.approvalRequired.tool}
                      </span>
                    </div>
                    <p className="mt-1">{turn.approvalRequired.summary}</p>
                    <p className="mt-1 font-mono text-[11px]">
                      SHA-256: {turn.approvalRequired.payload_sha256}
                    </p>
                  </div>
                )}

                {turn.answerText ? (
                  <div className="space-y-2 rounded-lg border border-slate-200 p-4 text-sm dark:border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <HonestyBadge variant="AI synthesis" />
                        {turn.status === 'partial' && <HonestyBadge variant="Stale" />}
                      </div>
                      {turn.traceId && (
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          trace {turn.traceId}
                        </span>
                      )}
                    </div>
                    <CitationText
                      text={turn.answerText}
                      citations={turn.citations}
                      onSelectCitation={(key) => setSelectedCitationKey(key)}
                    />
                  </div>
                ) : turn.status === 'error' ? (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-100"
                  >
                    <p className="font-semibold">Assistant request failed</p>
                    <p className="mt-1">
                      {turn.errorMessage ?? 'Unable to reach synthesis endpoint.'}
                      {turn.traceId && <span className="ml-2 font-mono">trace {turn.traceId}</span>}
                    </p>
                    <button
                      type="button"
                      onClick={() => void retryFailedSource(turn.id, scope)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-rose-300 bg-white px-2.5 py-1 font-medium text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100"
                    >
                      <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Retry
                    </button>
                  </div>
                ) : (
                  <div
                    aria-live="polite"
                    className="rounded-lg border border-slate-200 p-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400"
                  >
                    Streaming stage: {turn.activeStage ?? 'Starting'}…
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-4 flex items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800"
          >
            <label htmlFor="assistant-prompt" className="sr-only">
              Ask a clinical intelligence question
            </label>
            <input
              id="assistant-prompt"
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask a question with citation-locked synthesis..."
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {isStreaming ? (
              <button
                type="button"
                onClick={cancel}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!prompt.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-clinical-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-clinical-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>Send</span>
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </form>
        </section>

        <aside
          aria-label="Evidence and provenance rail"
          className="cip-card-pad rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
        >
          <Tabs.Root defaultValue="evidence">
            <Tabs.List className="flex flex-wrap gap-1 border-b border-slate-200 pb-2 dark:border-slate-800">
              <Tabs.Trigger
                value="evidence"
                className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 data-[state=active]:bg-slate-100 data-[state=active]:text-slate-900 dark:text-slate-400 dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white"
              >
                Evidence ({latestCitations.length})
              </Tabs.Trigger>
              <Tabs.Trigger
                value="trace"
                className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 data-[state=active]:bg-slate-100 data-[state=active]:text-slate-900 dark:text-slate-400 dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white"
              >
                Trace ({latestTurn?.traces.length ?? 0})
              </Tabs.Trigger>
              <Tabs.Trigger
                value="canvas"
                className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 data-[state=active]:bg-slate-100 data-[state=active]:text-slate-900 dark:text-slate-400 dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white"
              >
                Canvas ({latestTurn?.artifacts.length ?? 0})
              </Tabs.Trigger>
              <Tabs.Trigger
                value="conflicts"
                className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 data-[state=active]:bg-slate-100 data-[state=active]:text-slate-900 dark:text-slate-400 dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white"
              >
                Conflicts
              </Tabs.Trigger>
            </Tabs.List>

            <Tabs.Content value="evidence" className="space-y-2.5 pt-3 text-xs">
              {latestCitations.length > 0 ? (
                latestCitations.map((citation) => (
                  <button
                    key={citation.key}
                    type="button"
                    onClick={() => setSelectedCitationKey(citation.key)}
                    className="w-full rounded-lg border border-slate-200 p-2.5 text-left transition-colors hover:border-clinical-500 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-medium text-clinical-700 dark:text-clinical-100">
                        [ref:{citation.key}]
                      </span>
                      <HonestyBadge variant="Source verbatim" />
                    </div>
                    <p className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                      {citation.title}
                    </p>
                    <p className="mt-1 text-slate-500 dark:text-slate-400">
                      <NotReported value={citation.journal} /> ·{' '}
                      <span className="tabular-nums">
                        <NotReported value={citation.year} />
                      </span>
                    </p>
                  </button>
                ))
              ) : (
                <div className="space-y-1 text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>No citations loaded yet</span>
                  </div>
                  <p>
                    Send a question to populate citation-locked evidence cards. Clicking any{' '}
                    <span className="font-mono">[ref:PMID]</span> opens the full publication drawer.
                  </p>
                </div>
              )}
            </Tabs.Content>

            <Tabs.Content value="trace" className="pt-3">
              <TracePanel
                plan={latestTurn?.plan ?? null}
                traces={latestTurn?.traces ?? []}
                usage={latestTurn?.usage ?? null}
              />
            </Tabs.Content>

            <Tabs.Content value="canvas" className="pt-3">
              <ArtifactCanvas artifacts={latestTurn?.artifacts ?? []} />
            </Tabs.Content>

            <Tabs.Content
              value="conflicts"
              className="pt-3 text-xs text-slate-500 dark:text-slate-400"
            >
              Source disagreements appear here with side-by-side citations and a{' '}
              <HonestyBadge variant="Conflict" /> indicator when multiple MCP servers diverge.
            </Tabs.Content>
          </Tabs.Root>
        </aside>
      </div>

      <PublicationDrawer
        pmid={selectedCitation?.pmid ?? selectedCitationKey}
        open={selectedCitationKey !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedCitationKey(null);
        }}
      />
    </div>
  );
}
