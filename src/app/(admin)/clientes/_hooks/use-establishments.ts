'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib';
import type { Establishment } from '@/@core';

export function useEstablishments(clientId: string) {
  return useQuery<Establishment[]>({
    queryKey: ['clients', clientId, 'establishments'],
    queryFn: async () => {
      const { data } = await api.get(`/clients/${clientId}/establishments`);
      return data;
    },
    staleTime: 60_000,
    enabled: !!clientId,
  });
}
