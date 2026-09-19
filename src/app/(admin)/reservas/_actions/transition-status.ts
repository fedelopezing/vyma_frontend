"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { TransitionStatusSchema, type TransitionStatusFormData } from "../_types";
import type { ActionResult, Reservation } from "@/@core";

export async function transitionReservationStatus(
  id: string,
  data: TransitionStatusFormData,
): Promise<ActionResult<Reservation>> {
  const validated = TransitionStatusSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos de cambio de estado inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const headers = await getAuthHeaders();
    const res = await api.patch<Reservation>(
      `/reservations/${id}/status`,
      validated.data,
      { headers },
    );
    revalidatePath("/reservas");
    revalidatePath(`/reservas/${id}`);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al cambiar el estado de la reserva");
  }
}
