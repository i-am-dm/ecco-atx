import useSWR from 'swr';
import type { FirePoint } from '@ecco/shared';
import { mockFireData } from '../__mocks__/hexData';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useFireData() {
  const { data, error, isLoading } = useSWR<FirePoint[]>(
    '/api/fire/active',
    fetcher,
    {
      fallbackData: mockFireData,
      refreshInterval: 30000,
      revalidateOnFocus: false,
    },
  );

  return { data: data ?? [], error, isLoading };
}
