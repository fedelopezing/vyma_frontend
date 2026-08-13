'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib';
import type { Establishment } from '@/@core';

export function useEstablishment(clientId: string, establishmentId: string) {
  return useQuery<Establishment>({
    queryKey: ['clients', clientId, 'establishments', establishmentId],
    queryFn: async () => {
      const { data } = await api.get(`/clients/${clientId}/establishments/${establishmentId}`);
      return data;
    },
    staleTime: 60_000,
    enabled: !!clientId && !!establishmentId,
  });
}
