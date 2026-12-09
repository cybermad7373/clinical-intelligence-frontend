import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TracePanel } from '@/components/chat/TracePanel';
import type { SsePlanEvent, SseTraceEvent, SseUsageEvent } from '@/services/api/types';

const plan: SsePlanEvent = {
  plan_id: 'plan-1',
  route: 'Single MCP (s02_literature)',
  steps: [
    {
      id: 'step-1',
      server: 's02_literature',
      tool: 'search_pubmed',
      description: 'Search PubMed records',
      status: 'completed',
    },
  ],
};

const traces: SseTraceEvent[] = [
  {
    call_id: 'call-1',
    server: 's02_literature',
    tool: 'search_pubmed',
    status: 'ok',
    duration_ms: 142,
    record_count: 2,
  },
  {
    call_id: 'call-2',
    server: 's02_literature',
    tool: 'get_fulltext',
    status: 'error',
    duration_ms: null,
    record_count: null,
    error_code: 'SourceUnavailable',
    message: 'PMC BioC timed out.',
  },
];

const usage: SseUsageEvent = {
  prompt_tokens: 10,
  completion_tokens: 20,
  model: 'cip-synth-v1',
};

describe('TracePanel (FE-3.2)', () => {
  it('renders the empty hint before any run', () => {
    render(<TracePanel plan={null} traces={[]} usage={null} />);

    expect(
      screen.getByText(/Execution plan and MCP tool calls will appear here/)
    ).toBeInTheDocument();
  });

  it('renders plan steps, tool traces, usage and Not reported gaps', () => {
    render(<TracePanel plan={plan} traces={traces} usage={usage} />);

    expect(screen.getByText('s02_literature.search_pubmed')).toBeInTheDocument();
    expect(screen.getByText('Search PubMed records')).toBeInTheDocument();
    expect(screen.getByText('s02_literature:search_pubmed')).toBeInTheDocument();
    expect(screen.getByText('142 ms')).toBeInTheDocument();
    expect(screen.getByText(/PMC BioC timed out/)).toBeInTheDocument();
    expect(screen.getByText(/Prompt: 10 · Completion: 20 · cip-synth-v1/)).toBeInTheDocument();
    expect(screen.getAllByText('Not reported').length).toBeGreaterThan(0);
  });
});
