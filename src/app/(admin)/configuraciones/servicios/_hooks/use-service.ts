"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Service } from "@/@core";

export function useService(id: string) {
  return useQuery<Service>({
    queryKey: ["service", id],
    queryFn: async () => {
      const { data } = await api.get<Service>(`/services/${id}`);
      return data;
    },
    enabled: Boolean(id),
  });
}
