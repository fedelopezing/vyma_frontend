"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";

export async function deleteEstablishment(clientId: string, id: string): Promise<ActionResult<any>> {
  const headers = await getAuthHeaders();
  try {
    await api.delete(`/clients/${clientId}/establishments/${id}`, { headers });
    revalidatePath(`/clientes/${clientId}`);
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al eliminar el establecimiento");
  }
}
