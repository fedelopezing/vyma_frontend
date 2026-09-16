"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";

export async function deleteService(id: string): Promise<ActionResult<void>> {
  const headers = await getAuthHeaders();
  try {
    await api.delete(`/services/${id}`, { headers });
    revalidatePath("/configuraciones/servicios");
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(
      error,
      "No se puede eliminar el servicio porque está vinculado a contratos o agendamientos existentes.",
    );
  }
}
