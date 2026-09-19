"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Position } from "@/@core";

/**
 * Hook para consultar el detalle de un cargo por ID con TanStack Query.
 */
export function usePosition(id: number) {
  return useQuery<Position>({
    queryKey: ["positions", id],
    queryFn: async () => {
      const { data } = await api.get<Position>(`/positions/${id}`);
      return data;
    },
    staleTime: 60_000,
    enabled: Boolean(id) && !Number.isNaN(id),
  });
}
