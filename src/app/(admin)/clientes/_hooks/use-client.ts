'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib';
import type { Client } from '@/@core';

export function useClient(id: string) {
  return useQuery<Client>({
    queryKey: ['clients', id],
    queryFn: async () => {
      const { data } = await api.get(`/clients/${id}`);
      return data;
    },
    staleTime: 60_000,
    enabled: !!id,
  });
}
