"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";
import { EstablishmentSchema } from "../_types";
import type { EstablishmentFormData } from "../_types";

export async function updateEstablishment(
  clientId: string,
  id: string,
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

  const lat = validated.data.address?.latitude ?? validated.data.latitude;
  const lon = validated.data.address?.longitude ?? validated.data.longitude;

  const payload = {
    ...validated.data,
    address: validated.data.address
      ? {
          ...validated.data.address,
          latitude: lat,
          longitude: lon,
        }
      : lat !== undefined && lon !== undefined
        ? {
            displayName: validated.data.name,
            latitude: lat,
            longitude: lon,
          }
        : undefined,
    ...(lat !== undefined ? { latitude: lat } : {}),
    ...(lon !== undefined ? { longitude: lon } : {}),
  };

  try {
    await api.patch(`/clients/${clientId}/establishments/${id}`, payload, { headers });
    revalidatePath(`/clientes/${clientId}`);
    revalidatePath(`/clientes/${clientId}/establecimientos/${id}`);
    revalidatePath("/clientes/establecimientos");
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el establecimiento");
  }
}
