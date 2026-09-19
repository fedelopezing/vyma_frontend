"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { StaffMember, QueryAvailabilityDto } from "@/@core";

export function useAvailability(params: Partial<QueryAvailabilityDto>) {
  const isEnabled = Boolean(
    params.serviceId &&
      params.serviceId > 0 &&
      params.startAt &&
      params.endAt,
  );

  return useQuery<StaffMember[]>({
    queryKey: ["reservations", "availability", params],
    queryFn: async () => {
      const searchParams = new URLSearchParams({
        serviceId: String(params.serviceId),
        startAt: params.startAt!,
        endAt: params.endAt!,
      });
      if (params.excludeReservationId) {
        searchParams.set("excludeReservationId", params.excludeReservationId);
      }
      const { data } = await api.get<StaffMember[]>(`/reservations/availability?${searchParams.toString()}`);
      return data || [];
    },
    enabled: isEnabled,
    staleTime: 30_000,
  });
}
