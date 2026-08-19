"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";

export async function deleteContract(
  clientId: string,
  establishmentId: string,
  id: string,
): Promise<ActionResult> {
  const headers = await getAuthHeaders();
  try {
    await api.delete(`/clients/${clientId}/establishments/${establishmentId}/contracts/${id}`, {
      headers,
    });
    revalidatePath(`/clientes/${clientId}/establecimientos/${establishmentId}`);
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al eliminar el contrato");
  }
}
