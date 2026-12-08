import { http, HttpResponse } from 'msw';
import { MOCK_PUBLICATIONS } from '@/mocks/data/publications';
import { getApiBaseUrl } from '@/services/api/client';
import type {
  AssistantSseEvent,
  HealthResponse,
  LiteratureSearchResponse,
  PublicationDetailResponse,
} from '@/services/api/types';

function encodeSseEvent(id: string, event: AssistantSseEvent): string {
  return `id: ${id}\nevent: ${event.type}\ndata: ${JSON.stringify(event.data)}\n\n`;
}

export function createHandlers(baseUrl = getApiBaseUrl()) {
  return [
    http.get(`${baseUrl}/api/v1/health`, () => {
      const payload: HealthResponse = {
        status: 'ok',
        service: 'cip-backend (msw-mock)',
        version: '0.1.0-mock',
        mcp: {
          s02_literature: 'ok',
        },
        checked_at: new Date().toISOString(),
      };
      return HttpResponse.json(payload);
    }),

    http.get(`${baseUrl}/api/v1/explore/literature`, ({ request }) => {
      const url = new URL(request.url);
      const q = (url.searchParams.get('q') ?? '').trim();
      const fromYear = url.searchParams.get('from_year')?.trim() ?? '';
      const toYear = url.searchParams.get('to_year')?.trim() ?? '';
      const pubType = url.searchParams.get('pub_type')?.trim() ?? '';
      const page = Math.max(1, Number(url.searchParams.get('page') ?? '1') || 1);
      const pageSize = Math.max(
        1,
        Math.min(25, Number(url.searchParams.get('page_size') ?? '5') || 5)
      );

      if (q.toLowerCase() === 'error') {
        return HttpResponse.json(
          {
            type: 'https://cip.local/errors/source-unavailable',
            title: 'Source Unavailable',
            status: 503,
            detail: 'PubMed efetch adapter timed out during upstream retrieval.',
            trace_id: 'mock-trace-lit-503',
          },
          {
            status: 503,
            headers: { 'Content-Type': 'application/problem+json' },
          }
        );
      }

      const needle = q.toLowerCase();
      const isPartial = needle.includes('partial');

      const filtered = MOCK_PUBLICATIONS.filter((item) => {
        const effectiveNeedle = isPartial ? '' : needle;
        const matchesQuery =
          effectiveNeedle === '' ||
          item.title.toLowerCase().includes(effectiveNeedle) ||
          item.pmid.includes(effectiveNeedle) ||
          (item.journal?.toLowerCase().includes(effectiveNeedle) ?? false) ||
          item.meshTerms.some((term) => term.toLowerCase().includes(effectiveNeedle));
        const matchesType = !pubType || pubType === 'All' || item.pubType === pubType;
        const itemYear = item.year ? Number(item.year) : NaN;
        const matchesFrom = !fromYear || (!Number.isNaN(itemYear) && itemYear >= Number(fromYear));
        const matchesTo = !toYear || (!Number.isNaN(itemYear) && itemYear <= Number(toYear));
        return matchesQuery && matchesType && matchesFrom && matchesTo;
      });

      const start = (page - 1) * pageSize;
      const paged = filtered.slice(start, start + pageSize);

      const payload: LiteratureSearchResponse = {
        data: {
          items: paged,
          total: filtered.length,
          page,
          page_size: pageSize,
          next_cursor: start + pageSize < filtered.length ? String(page + 1) : null,
          query_echo: q,
        },
        provenance: {
          source_name: 'PubMed (s02_literature)',
          retrieved_at: new Date().toISOString(),
          license_class: 'public-domain',
        },
        derivation: null,
        warnings: isPartial
          ? [
              {
                code: 'Partial',
                source: 'pmc_oa_bioc',
                message: 'Full-text enrichment source timed out; returning PubMed summary records.',
              },
            ]
          : [],
        partial: isPartial,
        failed_sources: isPartial ? ['pmc_oa_bioc'] : [],
      };

      return HttpResponse.json(payload);
    }),

    http.get(`${baseUrl}/api/v1/explore/literature/:pmid`, ({ params }) => {
      const pmid = String(params.pmid ?? '');
      const found = MOCK_PUBLICATIONS.find((item) => item.pmid === pmid);
      if (!found) {
        return HttpResponse.json(
          {
            type: 'https://cip.local/errors/not-found',
            title: 'Publication Not Found',
            status: 404,
            detail: `No publication record found for PMID ${pmid}.`,
            trace_id: `mock-trace-pmid-${pmid}`,
          },
          {
            status: 404,
            headers: { 'Content-Type': 'application/problem+json' },
          }
        );
      }

      const payload: PublicationDetailResponse = {
        data: found,
        provenance: found.provenance ?? null,
        derivation: null,
        warnings: [],
        partial: false,
      };
      return HttpResponse.json(payload);
    }),

    http.post(`${baseUrl}/api/v1/conversations/:id/messages`, async ({ request, params }) => {
      const body = (await request.json().catch(() => ({}))) as {
        message?: string;
        retry_source?: string | null;
      };
      const prompt = (body.message ?? '').trim();
      const lower = prompt.toLowerCase();
      const conversationId = String(params.id ?? 'conv-demo');
      const simulatePartial = lower.includes('partial') && !body.retry_source;

      if (lower === 'fatal') {
        return HttpResponse.json(
          {
            type: 'https://cip.local/errors/rate-limited',
            title: 'Rate Limited',
            status: 429,
            detail: 'Upstream source rate limit reached. Retry after backoff.',
            trace_id: 'mock-trace-sse-429',
          },
          {
            status: 429,
            headers: {
              'Content-Type': 'application/problem+json',
              'Retry-After': '5',
            },
          }
        );
      }

      const events: AssistantSseEvent[] = [
        { type: 'stage', data: { stage: 'Understand', status: 'started' } },
        { type: 'stage', data: { stage: 'Understand', status: 'completed' } },
        { type: 'stage', data: { stage: 'Plan', status: 'started' } },
        {
          type: 'plan',
          data: {
            plan_id: 'plan-mock-001',
            route: 'Single MCP (s02_literature)',
            steps: [
              {
                id: 'step-1',
                server: 's02_literature',
                tool: 'search_pubmed',
                description: `Query PubMed records for "${prompt || 'relapsed solid tumors'}"`,
                status: 'completed',
              },
              {
                id: 'step-2',
                server: 's02_literature',
                tool: 'get_publication',
                description: 'Fetch structured abstracts & MeSH provenance',
                status: simulatePartial ? 'failed' : 'completed',
              },
            ],
          },
        },
        { type: 'stage', data: { stage: 'Retrieve', status: 'started' } },
        {
          type: 'trace',
          data: {
            call_id: 'call-1',
            server: 's02_literature',
            tool: 'search_pubmed',
            status: 'ok',
            duration_ms: 142,
            record_count: 2,
          },
        },
        ...(simulatePartial
          ? ([
              {
                type: 'trace',
                data: {
                  call_id: 'call-2',
                  server: 's02_literature',
                  tool: 'get_fulltext',
                  status: 'error',
                  duration_ms: 5002,
                  record_count: 0,
                  error_code: 'SourceUnavailable',
                  message: 'PMC BioC full-text endpoint timed out.',
                },
              },
              {
                type: 'warning',
                data: {
                  code: 'Partial',
                  source: 's02_literature:get_fulltext',
                  message:
                    'PMC BioC full-text retrieval timed out; answer is synthesized from PubMed abstracts only.',
                },
              },
            ] satisfies AssistantSseEvent[])
          : ([
              {
                type: 'trace',
                data: {
                  call_id: 'call-2',
                  server: 's02_literature',
                  tool: 'get_publication',
                  status: 'ok',
                  duration_ms: 198,
                  record_count: 2,
                },
              },
            ] satisfies AssistantSseEvent[])),
        {
          type: 'citation',
          data: {
            citation: {
              key: '38412019',
              pmid: '38412019',
              title: MOCK_PUBLICATIONS[0].title,
              journal: MOCK_PUBLICATIONS[0].journal,
              year: MOCK_PUBLICATIONS[0].year,
              source_name: 'PubMed (s02_literature)',
              url: 'https://pubmed.ncbi.nlm.nih.gov/38412019/',
              snippet: MOCK_PUBLICATIONS[0].abstract,
              license_class: 'public-domain',
            },
          },
        },
        {
          type: 'citation',
          data: {
            citation: {
              key: '38110422',
              pmid: '38110422',
              title: MOCK_PUBLICATIONS[2].title,
              journal: MOCK_PUBLICATIONS[2].journal,
              year: MOCK_PUBLICATIONS[2].year,
              source_name: 'PubMed (s02_literature)',
              url: 'https://pubmed.ncbi.nlm.nih.gov/38110422/',
              snippet: MOCK_PUBLICATIONS[2].abstract,
              license_class: 'public-domain',
            },
          },
        },
        { type: 'stage', data: { stage: 'Verify', status: 'completed' } },
        { type: 'stage', data: { stage: 'Write', status: 'started' } },
        {
          type: 'token',
          data: {
            delta:
              'Phase 3 randomized evidence supports biomarker-selected targeted therapy in relapsed solid tumors [ref:38412019]. ',
          },
        },
        {
          type: 'token',
          data: {
            delta:
              'Pooled meta-analytic data further characterize sequencing trade-offs across checkpoint regimens [ref:38110422].',
          },
        },
        {
          type: 'artifact',
          data: {
            artifact: {
              id: 'art-evidence-summary',
              kind: 'table',
              title: 'Retrieved Literature Summary (MSW Fixture)',
              columns: ['PMID', 'Study Type', 'Year', 'Journal'],
              rows: [
                {
                  PMID: '38412019',
                  'Study Type': 'Randomized Controlled Trial',
                  Year: '2025',
                  Journal: 'New England Journal of Medicine',
                },
                {
                  PMID: '38110422',
                  'Study Type': 'Meta-Analysis',
                  Year: '2025',
                  Journal: 'The Lancet Oncology',
                },
              ],
            },
          },
        },
        {
          type: 'usage',
          data: {
            prompt_tokens: 412,
            completion_tokens: 96,
            model: 'cip-synth-v1 (mock)',
            estimated_cost_usd: 0,
          },
        },
        ...(simulatePartial
          ? ([
              {
                type: 'error',
                data: {
                  code: 'Partial',
                  source: 's02_literature:get_fulltext',
                  message:
                    'Full-text BioC fetch failed; partial citation-locked summary delivered.',
                  trace_id: 'mock-trace-partial-001',
                  retryable: true,
                },
              },
            ] satisfies AssistantSseEvent[])
          : []),
        {
          type: 'done',
          data: {
            conversation_id: conversationId,
            message_id: `msg-${Date.now()}`,
            trace_id: 'mock-trace-sse-001',
            partial: simulatePartial,
            failed_sources: simulatePartial ? ['s02_literature:get_fulltext'] : [],
          },
        },
      ];

      const encoder = new TextEncoder();
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          events.forEach((evt, index) => {
            controller.enqueue(encoder.encode(encodeSseEvent(String(index + 1), evt)));
          });
          controller.close();
        },
      });

      return new HttpResponse(stream, {
        status: 200,
        headers: {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache',
        },
      });
    }),
  ];
}

export const handlers = createHandlers();
