"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { StaffAssignment } from "@/@core";

export function useEstablishmentStaff(clientId: string, establishmentId: string) {
  return useQuery<StaffAssignment[]>({
    queryKey: ["clients", clientId, "establishments", establishmentId, "staff"],
    queryFn: async () => {
      const { data } = await api.get(
        `/clients/${clientId}/establishments/${establishmentId}/staff`,
      );
      return data;
    },
    staleTime: 30_000,
    enabled: !!clientId && !!establishmentId,
  });
}
