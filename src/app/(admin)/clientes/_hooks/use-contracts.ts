'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib';
import type { ClientContract } from '@/@core';

export function useContracts(clientId: string, establishmentId: string) {
  return useQuery<ClientContract[]>({
    queryKey: ['clients', clientId, 'establishments', establishmentId, 'contracts'],
    queryFn: async () => {
      const { data } = await api.get(
        `/clients/${clientId}/establishments/${establishmentId}/contracts`,
      );
      return data;
    },
    staleTime: 60_000,
    enabled: !!clientId && !!establishmentId,
  });
}
