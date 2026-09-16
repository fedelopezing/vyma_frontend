"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";
import { RepresentativeSchema } from "../_types";
import type { RepresentativeFormData } from "../_types";

export async function updateRepresentative(
  clientId: string,
  id: string,
  data: RepresentativeFormData,
): Promise<ActionResult> {
  const headers = await getAuthHeaders();

  const validated = RepresentativeSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    await api.patch(`/clients/${clientId}/representatives/${id}`, validated.data, { headers });
    revalidatePath(`/clientes/${clientId}`);
    revalidatePath(`/clientes/${clientId}/edit`);
    revalidatePath("/clientes");
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el representante");
  }
}
