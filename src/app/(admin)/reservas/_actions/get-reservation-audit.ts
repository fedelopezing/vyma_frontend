"use server";

import axios from "axios";
import { redirect, unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import type { ReservationPriceAudit } from "@/@core";

export async function getReservationAudit(id: string): Promise<ReservationPriceAudit[]> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get<ReservationPriceAudit[]>(`/reservations/${id}/audit`, {
      headers,
    });
    return data || [];
  } catch (error) {
    unstable_rethrow(error);
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      redirect("/login");
    }
    console.error(`Error fetching audit logs for reservation ${id}:`, error);
    return [];
  }
}
