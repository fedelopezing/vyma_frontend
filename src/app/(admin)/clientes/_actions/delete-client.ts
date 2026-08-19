"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";

export async function deleteClient(id: string): Promise<ActionResult<void>> {
  const headers = await getAuthHeaders();
  try {
    await api.delete(`/clients/${id}`, { headers });
    revalidatePath("/clientes");
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al eliminar el cliente");
  }
}
