"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { PriceOverrideSchema, type PriceOverrideFormData } from "../_types";
import type { ActionResult, Reservation } from "@/@core";

export async function priceOverride(
  id: string,
  data: PriceOverrideFormData,
): Promise<ActionResult<Reservation>> {
  const validated = PriceOverrideSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos de ajuste de tarifa inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const headers = await getAuthHeaders();
    const res = await api.patch<Reservation>(
      `/reservations/${id}/price-override`,
      validated.data,
      { headers },
    );
    revalidatePath("/reservas");
    revalidatePath(`/reservas/${id}`);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al ajustar la tarifa de la reserva");
  }
}
