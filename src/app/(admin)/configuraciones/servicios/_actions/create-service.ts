"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { CreateServiceSchema, type CreateServiceFormData } from "../_types";
import type { ActionResult, Service } from "@/@core";

export async function createService(data: CreateServiceFormData): Promise<ActionResult<Service>> {
  const headers = await getAuthHeaders();
  const validated = CreateServiceSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos de formulario inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await api.post<Service>("/services", validated.data, { headers });
    revalidatePath("/configuraciones/servicios");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al crear el servicio");
  }
}
