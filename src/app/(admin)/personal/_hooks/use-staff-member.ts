"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { StaffMember } from "@/@core";

export function useStaffMember(id: number) {
  return useQuery<StaffMember>({
    queryKey: ["staff", id],
    queryFn: async () => {
      const { data } = await api.get(`/staff/${id}`);
      return data;
    },
    staleTime: 60_000,
    enabled: !!id,
  });
}
