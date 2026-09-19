"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { PaginatedReservations, ReservationQueryParams } from "@/@core";

export function useReservations(
  params: ReservationQueryParams = {},
  initialData?: PaginatedReservations,
) {
  const isDefaultParams =
    (!params.page || params.page === 1) &&
    !params.status &&
    !params.scheduledAtFrom &&
    !params.scheduledAtTo &&
    !params.clientId &&
    !params.serviceId &&
    !params.staffMemberId;

  return useQuery<PaginatedReservations>({
    queryKey: ["reservations", params],
    queryFn: async () => {
      const query = new URLSearchParams();
      if (params.page) query.set("page", String(params.page));
      if (params.limit) query.set("limit", String(params.limit));
      if (params.status) query.set("status", params.status);
      if (params.clientId) query.set("clientId", params.clientId);
      if (params.serviceId) query.set("serviceId", String(params.serviceId));
      if (params.staffMemberId) query.set("staffMemberId", String(params.staffMemberId));
      if (params.scheduledAtFrom) query.set("scheduledAtFrom", params.scheduledAtFrom);
      if (params.scheduledAtTo) query.set("scheduledAtTo", params.scheduledAtTo);

      const queryString = query.toString() ? `?${query.toString()}` : "";
      const { data } = await api.get<PaginatedReservations>(`/reservations${queryString}`);
      return data;
    },
    initialData: isDefaultParams ? initialData : undefined,
    placeholderData: (prev) => prev,
    staleTime: 0,
  });
}
