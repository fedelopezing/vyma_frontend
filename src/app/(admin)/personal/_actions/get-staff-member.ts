"use server";

import axios from "axios";
import { redirect, unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import type { StaffMember } from "@/@core";

/**
 * Obtiene los detalles de un colaborador por su ID desde el servidor (RSC).
 * Retorna `null` si no se encuentra o hay un error.
 */
export async function getStaffMemberById(id: string | number): Promise<StaffMember | null> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get<StaffMember>(`/staff/${id}`, { headers });
    return data;
  } catch (error) {
    unstable_rethrow(error);
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      redirect("/login");
    }
    console.error(`Error fetching staff member ${id}:`, error);
    return null;
  }
}
