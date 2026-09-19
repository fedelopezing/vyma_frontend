"use server";

import axios from "axios";
import { redirect, unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import type { Position } from "@/@core";

/**
 * Obtiene el detalle de un puesto por su ID numérico.
 */
export async function getPosition(id: number): Promise<Position | null> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get<Position>(`/positions/${id}`, { headers });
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
    console.error(`Error fetching position with id ${id}:`, error);
    return null;
  }
}
