"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Service } from "@/@core";

export function useActiveServices() {
  return useQuery<Service[]>({
    queryKey: ["services", { isActive: true }],
    queryFn: async () => {
      const { data } = await api.get<Service[]>("/services", {
        params: { isActive: true },
      });
      return data || [];
    },
    staleTime: 60_000,
  });
}
