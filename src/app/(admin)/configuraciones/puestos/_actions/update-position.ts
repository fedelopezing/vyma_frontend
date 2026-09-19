"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { UpdatePositionSchema, type UpdatePositionFormData } from "../_types";
import type { ActionResult, Position } from "@/@core";

/**
 * Server Action para actualizar un cargo existente por su ID numérico.
 */
export async function updatePosition(
  id: number,
  data: UpdatePositionFormData,
): Promise<ActionResult<Position>> {
  const headers = await getAuthHeaders();
  const validated = UpdatePositionSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos de formulario inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const payload: { name?: string; description?: string | null; isActive?: boolean } = {};
    if (validated.data.name !== undefined) payload.name = validated.data.name.trim();
    if (validated.data.description !== undefined) {
      payload.description = validated.data.description?.trim() || null;
    }
    if (validated.data.isActive !== undefined) payload.isActive = validated.data.isActive;

    const res = await api.patch<Position>(`/positions/${id}`, payload, { headers });
    revalidatePath("/configuraciones/puestos");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el cargo");
  }
}
