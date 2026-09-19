"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Position } from "@/@core";

/**
 * Hook para el selector de cargos en el formulario de Staff — solo cargos activos del Tenant.
 */
export function useActivePositions() {
  return useQuery<Position[]>({
    queryKey: ["positions", { isActive: true }],
    queryFn: async () => {
      const { data } = await api.get<Position[]>("/positions", {
        params: { isActive: true },
      });
      return data || [];
    },
    staleTime: 5 * 60_000, // 5 min de staleTime para evitar refetches innecesarios
  });
}
