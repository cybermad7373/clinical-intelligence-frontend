import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getApiBaseUrl, getHealth, type HealthResponse } from '@/services/api/client';

export type HealthPhase = 'checking' | 'waking' | 'online' | 'degraded' | 'unreachable';

export interface UseHealthStatusResult {
  phase: HealthPhase;
  data?: HealthResponse;
  error: Error | null;
  apiBaseUrl: string;
  lastCheckedAt: Date | null;
  isFetching: boolean;
  refetch: () => void;
}

/**
 * Calls GET /api/v1/health and switches to the "waking" phase when the free-tier
 * backend cold start takes longer than five seconds (Render Free ~15 min idle).
 */
export function useHealthStatus(coldStartThresholdMs = 5000): UseHealthStatusResult {
  const [coldStart, setColdStart] = useState(false);
  const handleColdStart = useCallback(() => setColdStart(true), []);

  const query = useQuery<HealthResponse, Error>({
    queryKey: ['system', 'health'],
    queryFn: ({ signal }) =>
      getHealth({ signal, onColdStart: handleColdStart, coldStartThresholdMs }),
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (query.isFetching) {
      setColdStart(false);
    }
  }, [query.isFetching]);

  const { refetch: queryRefetch } = query;
  const refetch = useCallback(() => {
    setColdStart(false);
    void queryRefetch();
  }, [queryRefetch]);

  let phase: HealthPhase;
  if (query.isPending) {
    phase = coldStart ? 'waking' : 'checking';
  } else if (query.isError || query.data?.status === 'unavailable') {
    phase = 'unreachable';
  } else if (query.data?.status === 'degraded') {
    phase = 'degraded';
  } else {
    phase = 'online';
  }

  const lastCheckedAt =
    query.dataUpdatedAt > 0
      ? new Date(query.dataUpdatedAt)
      : query.errorUpdatedAt > 0
        ? new Date(query.errorUpdatedAt)
        : null;

  return {
    phase,
    data: query.data,
    error: query.error,
    apiBaseUrl: getApiBaseUrl(),
    lastCheckedAt,
    isFetching: query.isFetching,
    refetch,
  };
}
