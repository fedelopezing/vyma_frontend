"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";

/**
 * Server Action para eliminar un cargo por ID.
 * Si tiene colaboradores asignados, la API responderá con 409 Conflict.
 */
export async function deletePosition(id: number): Promise<ActionResult<void>> {
  const headers = await getAuthHeaders();
  try {
    await api.delete(`/positions/${id}`, { headers });
    revalidatePath("/configuraciones/puestos");
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(
      error,
      "No se puede eliminar el cargo porque tiene colaboradores asignados o no existe.",
    );
  }
}
