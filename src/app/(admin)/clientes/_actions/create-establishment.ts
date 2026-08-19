"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";
import { EstablishmentSchema } from "../_types";
import type { EstablishmentFormData } from "../_types";

export async function createEstablishment(
  clientId: string,
  data: EstablishmentFormData,
): Promise<ActionResult> {
  const headers = await getAuthHeaders();

  const validated = EstablishmentSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    await api.post(`/clients/${clientId}/establishments`, validated.data, { headers });
    revalidatePath(`/clientes/${clientId}`);
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al crear el establecimiento");
  }
}
