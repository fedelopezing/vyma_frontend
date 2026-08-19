"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";

export async function unassignStaff(
  clientId: string,
  establishmentId: string,
  staffId: string,
): Promise<ActionResult> {
  const headers = await getAuthHeaders();
  try {
    await api.delete(`/clients/${clientId}/establishments/${establishmentId}/staff/${staffId}`, {
      headers,
    });
    revalidatePath(`/clientes/${clientId}/establecimientos/${establishmentId}`);
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al remover el colaborador");
  }
}
