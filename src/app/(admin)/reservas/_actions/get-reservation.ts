"use server";

import axios from "axios";
import { redirect, unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import type { Reservation } from "@/@core";

export async function getReservation(id: string): Promise<Reservation | null> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get<Reservation>(`/reservations/${id}`, { headers });
    return data || null;
  } catch (error) {
    unstable_rethrow(error);
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        redirect("/login");
      }
      if (error.response?.status === 404) {
        return null;
      }
    }
    console.error(`Error fetching reservation ${id}:`, error);
    return null;
  }
}
