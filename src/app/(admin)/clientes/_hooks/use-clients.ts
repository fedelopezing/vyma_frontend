'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib';
import type { PaginatedClientsResponse, ClientQueryParams } from '@/@core';

export function useClients(params: ClientQueryParams = {}) {
  return useQuery<PaginatedClientsResponse>({
    queryKey: ['clients', params],
    queryFn: async () => {
      const { data } = await api.get('/clients', { params });
      return data;
    },
    staleTime: 30_000,
  });
}
