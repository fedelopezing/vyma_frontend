"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Position, PositionQueryParams } from "@/@core";

/**
 * Hook para consultar la lista de puestos/cargos del tenant con filtros opcionales.
 */
export function usePositions(params?: PositionQueryParams) {
  return useQuery<Position[]>({
    queryKey: ["positions", params],
    queryFn: async () => {
      const { data } = await api.get<Position[]>("/positions", { params });
      return data || [];
    },
    staleTime: 60_000,
  });
}
