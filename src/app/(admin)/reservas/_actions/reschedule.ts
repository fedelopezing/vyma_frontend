"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { RescheduleSchema, type RescheduleFormData } from "../_types";
import type { ActionResult, Reservation } from "@/@core";

export async function rescheduleReservation(
  id: string,
  data: RescheduleFormData,
): Promise<ActionResult<Reservation>> {
  const validated = RescheduleSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos de reprogramación inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const headers = await getAuthHeaders();
    const res = await api.patch<Reservation>(
      `/reservations/${id}/reschedule`,
      validated.data,
      { headers },
    );
    revalidatePath("/reservas");
    revalidatePath(`/reservas/${id}`);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al reprogramar la reserva");
  }
}
