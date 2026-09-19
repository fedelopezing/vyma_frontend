"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Reservation } from "@/@core";

export function useReservation(id: string, initialData?: Reservation | null) {
  return useQuery<Reservation | null>({
    queryKey: ["reservation", id],
    queryFn: async () => {
      const { data } = await api.get<Reservation>(`/reservations/${id}`);
      return data;
    },
    initialData: initialData ?? undefined,
    enabled: Boolean(id),
    staleTime: 10_000,
  });
}
