import { useState, useEffect } from 'react';
import useSWR from 'swr';
import type { H3CellAggregation } from '@ecco/shared';
import { mock311Data, mockCrashData } from '../__mocks__/hexData';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

/** Debounce a value to limit API calls during time playback */
function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

export function useHexagonData(layer: 'sr311' | 'crash', from?: string, to?: string) {
  // Debounce the 'to' date so time playback doesn't hammer the API
  const debouncedTo = useDebouncedValue(to, 400);

  const params = new URLSearchParams({ layer, aggregate: 'true' });
  if (from) params.set('from', from);
  if (debouncedTo) params.set('to', debouncedTo);

  const { data, error, isLoading } = useSWR<H3CellAggregation[]>(
    from && debouncedTo ? `/api/hexagons?${params}` : null,
    fetcher,
    {
      fallbackData: layer === 'sr311' ? mock311Data : mockCrashData,
      revalidateOnFocus: false,
      errorRetryCount: 3,
      keepPreviousData: true,
    },
  );

  return { data: data ?? [], error, isLoading };
}
