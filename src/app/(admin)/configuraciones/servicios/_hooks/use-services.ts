"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Service, ServiceQueryParams } from "@/@core";

export function useServices(params?: ServiceQueryParams) {
  return useQuery<Service[]>({
    queryKey: ["services", params],
    queryFn: async () => {
      const { data } = await api.get<Service[]>("/services", { params });
      return data || [];
    },
    staleTime: 60_000,
  });
}
