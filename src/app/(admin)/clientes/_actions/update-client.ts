"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { ClientSchema, type ClientFormData } from "../_types";
import type { ActionResult } from "@/@core";

export async function updateClient(
  id: string,
  data: ClientFormData,
): Promise<ActionResult<{ id: string }>> {
  const headers = await getAuthHeaders();

  const validated = ClientSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos de formulario inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await api.patch(`/clients/${id}`, validated.data, { headers });
    revalidatePath(`/clientes/${id}`);
    revalidatePath("/clientes");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el cliente");
  }
}
