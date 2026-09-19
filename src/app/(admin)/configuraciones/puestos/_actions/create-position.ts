"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { CreatePositionSchema, type CreatePositionFormData } from "../_types";
import type { ActionResult, Position } from "@/@core";

/**
 * Server Action para crear un nuevo puesto/cargo.
 */
export async function createPosition(
  data: CreatePositionFormData,
): Promise<ActionResult<Position>> {
  const headers = await getAuthHeaders();
  const validated = CreatePositionSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos de formulario inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const payload = {
      name: validated.data.name.trim(),
      description: validated.data.description?.trim() || undefined,
    };

    const res = await api.post<Position>("/positions", payload, { headers });
    revalidatePath("/configuraciones/puestos");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al crear el cargo");
  }
}
