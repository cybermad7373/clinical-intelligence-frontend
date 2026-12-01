import { useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { Send } from 'lucide-react';
import { HonestyBadge } from '@/components/honesty/HonestyBadge';

const PIPELINE_STAGES = ['Understand', 'Plan', 'Retrieve', 'Verify', 'Write'] as const;

export function AssistantPage() {
  const [prompt, setPrompt] = useState('');
  const [activeStage] = useState<string>('Retrieve');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">AI Assistant</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            S0 wireframe · Citation-locked SSE synthesis &amp; evidence rail (live in Stage S3).
          </p>
        </div>
        <HonestyBadge variant="AI synthesis" />
      </div>

      <nav
        aria-label="Orchestration stage progress"
        className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
      >
        {PIPELINE_STAGES.map((stage, idx) => {
          const isCurrent = stage === activeStage;
          return (
            <div key={stage} className="flex items-center gap-2">
              <span
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  isCurrent
                    ? 'bg-clinical-600 text-white'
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
          className="flex min-h-[360px] flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2"
        >
          <div className="space-y-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-800 dark:bg-slate-950">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Sample Question
              </p>
              <p className="mt-1 text-slate-800 dark:text-slate-200">
                What Phase 3 randomized evidence exists for targeted therapy in relapsed solid
                tumors?
              </p>
            </div>

            <div className="space-y-2 rounded-lg border border-slate-200 p-4 text-sm dark:border-slate-800">
              <div className="flex items-center gap-2">
                <HonestyBadge variant="AI synthesis" />
                <span className="font-mono text-xs text-clinical-700 dark:text-clinical-100">
                  [ref:38412019]
                </span>
              </div>
              <p className="leading-relaxed text-slate-700 dark:text-slate-300">
                Wireframe response placeholder. In Stage S3, every factual claim will stream via SSE
                with resolvable citation keys linked to the right-hand Evidence rail.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => e.preventDefault()}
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
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-clinical-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-clinical-700"
            >
              <span>Send</span>
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        </section>

        <aside
          aria-label="Evidence and provenance rail"
          className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <Tabs.Root defaultValue="evidence">
            <Tabs.List className="flex gap-1 border-b border-slate-200 pb-2 dark:border-slate-800">
              <Tabs.Trigger
                value="evidence"
                className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 data-[state=active]:bg-slate-100 data-[state=active]:text-slate-900 dark:text-slate-400 dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white"
              >
                Evidence
              </Tabs.Trigger>
              <Tabs.Trigger
                value="canvas"
                className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 data-[state=active]:bg-slate-100 data-[state=active]:text-slate-900 dark:text-slate-400 dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white"
              >
                Canvas
              </Tabs.Trigger>
              <Tabs.Trigger
                value="conflicts"
                className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 data-[state=active]:bg-slate-100 data-[state=active]:text-slate-900 dark:text-slate-400 dark:data-[state=active]:bg-slate-800 dark:data-[state=active]:text-white"
              >
                Conflicts
              </Tabs.Trigger>
            </Tabs.List>

            <Tabs.Content
              value="evidence"
              className="pt-3 text-xs text-slate-600 dark:text-slate-300"
            >
              <p className="font-mono font-medium text-clinical-700 dark:text-clinical-100">
                [ref:38412019]
              </p>
              <p className="mt-1">
                Phase 3 Randomized Trial of Targeted Therapy in Relapsed Solid Tumors (NEJM, 2025).
              </p>
            </Tabs.Content>
            <Tabs.Content
              value="canvas"
              className="pt-3 text-xs text-slate-500 dark:text-slate-400"
            >
              Structured tables and JSON fallback canvases render here.
            </Tabs.Content>
            <Tabs.Content
              value="conflicts"
              className="pt-3 text-xs text-slate-500 dark:text-slate-400"
            >
              Source disagreements appear here with side-by-side citations.
            </Tabs.Content>
          </Tabs.Root>
        </aside>
      </div>
    </div>
  );
}
