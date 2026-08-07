"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { PaginatedStaffResponse, StaffQueryParams } from "@/@core";

export function useStaff(params: StaffQueryParams = {}) {
  return useQuery<PaginatedStaffResponse>({
    queryKey: ["staff", params],
    queryFn: async () => {
      const { data } = await api.get("/staff", { params });
      return data;
    },
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}
