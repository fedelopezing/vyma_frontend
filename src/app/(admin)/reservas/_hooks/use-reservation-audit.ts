"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { ReservationPriceAudit } from "@/@core";

export function useReservationAudit(reservationId: string) {
  return useQuery<ReservationPriceAudit[]>({
    queryKey: ["reservation-audit", reservationId],
    queryFn: async () => {
      const { data } = await api.get<ReservationPriceAudit[]>(
        `/reservations/${reservationId}/audit`,
      );
      return data || [];
    },
    enabled: Boolean(reservationId),
    staleTime: Infinity, // Immutable price audit logs
  });
}
