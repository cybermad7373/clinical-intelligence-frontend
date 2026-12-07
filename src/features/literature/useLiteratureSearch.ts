import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { searchLiterature } from '@/services/api/client';
import type { LiteratureSearchParams } from '@/services/api/types';

export function useLiteratureSearch(params: LiteratureSearchParams) {
  const [coldStart, setColdStart] = useState(false);
  const handleColdStart = useCallback(() => setColdStart(true), []);

  const query = useQuery({
    queryKey: ['literature', 'search', params],
    queryFn: ({ signal }) =>
      searchLiterature(params, {
        signal,
        onColdStart: handleColdStart,
      }),
    retry: false,
  });

  useEffect(() => {
    if (query.isFetching) {
      setColdStart(false);
    }
  }, [query.isFetching]);

  return {
    ...query,
    coldStart,
  };
}
