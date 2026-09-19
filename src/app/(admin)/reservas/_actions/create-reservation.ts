"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { CreateReservationSchema, type CreateReservationFormData } from "../_types";
import type { ActionResult, Reservation } from "@/@core";

export async function createReservation(
  data: CreateReservationFormData,
): Promise<ActionResult<Reservation>> {
  const validated = CreateReservationSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos del formulario inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const headers = await getAuthHeaders();
    const res = await api.post<Reservation>("/reservations", validated.data, { headers });
    revalidatePath("/reservas");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al crear la reserva");
  }
}
