"use server";

import axios from "axios";
import { redirect, unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import type { Position, PositionQueryParams } from "@/@core";

/**
 * Obtiene la lista de cargos/puestos del tenant actual.
 * Admite filtros opcionales de búsqueda por texto o estado activo/inactivo.
 */
export async function getPositions(params?: PositionQueryParams): Promise<Position[]> {
  try {
    const headers = await getAuthHeaders();
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.isActive !== undefined) query.set("isActive", String(params.isActive));

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const { data } = await api.get<Position[]>(`/positions${queryString}`, { headers });
    return data || [];
  } catch (error) {
    unstable_rethrow(error);
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      redirect("/login");
    }
    console.error("Error fetching positions:", error);
    return [];
  }
}
