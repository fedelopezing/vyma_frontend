"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { ClientRepresentative } from "@/@core";

export function useRepresentatives(clientId: string) {
  return useQuery<ClientRepresentative[]>({
    queryKey: ["clients", clientId, "representatives"],
    queryFn: async () => {
      const { data } = await api.get(`/clients/${clientId}/representatives`);
      return data;
    },
    staleTime: 60_000,
    enabled: !!clientId,
  });
}
