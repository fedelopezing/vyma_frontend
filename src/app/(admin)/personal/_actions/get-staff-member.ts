import { api, getAuthHeaders } from "@/lib";
import type { StaffMember } from "@/@core";

/**
 * Obtiene los detalles de un colaborador por su ID desde el servidor (RSC).
 * Retorna `null` si no se encuentra o hay un error.
 */
export async function getStaffMemberById(id: string): Promise<StaffMember | null> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get<StaffMember>(`/staff/${id}`, { headers });
    return data;
  } catch {
    return null;
  }
}
