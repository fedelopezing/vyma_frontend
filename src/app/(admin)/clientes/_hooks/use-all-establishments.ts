"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Establishment } from "@/@core";

export function useAllEstablishments() {
  return useQuery<Establishment[]>({
    queryKey: ["clients", "establishments", "all"],
    queryFn: async () => {
      const { data } = await api.get<Establishment[]>("/clients/establishments");
      return data || [];
    },
    staleTime: 60_000,
  });
}
