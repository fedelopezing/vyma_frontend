"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";

export async function deleteReservation(
  id: string,
): Promise<ActionResult<{ success: boolean }>> {
  try {
    const headers = await getAuthHeaders();
    await api.delete(`/reservations/${id}`, { headers });
    revalidatePath("/reservas");
    return { success: true, data: { success: true } };
  } catch (error) {
    return handleActionError(error, "Error al eliminar la reserva");
  }
}
