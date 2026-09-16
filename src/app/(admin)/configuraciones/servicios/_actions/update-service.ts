"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { UpdateServiceSchema, type UpdateServiceFormData } from "../_types";
import type { ActionResult, Service } from "@/@core";

export async function updateService(
  id: string,
  data: UpdateServiceFormData,
): Promise<ActionResult<Service>> {
  const headers = await getAuthHeaders();
  const validated = UpdateServiceSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos de formulario inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await api.patch<Service>(`/services/${id}`, validated.data, { headers });
    revalidatePath("/configuraciones/servicios");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el servicio");
  }
}
