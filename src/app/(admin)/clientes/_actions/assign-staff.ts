"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";
import { StaffAssignmentSchema } from "../_types";
import type { StaffAssignmentFormData } from "../_types";

export async function assignStaff(
  clientId: string,
  establishmentId: string,
  data: StaffAssignmentFormData,
): Promise<ActionResult> {
  const headers = await getAuthHeaders();

  const validated = StaffAssignmentSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    await api.post(`/clients/${clientId}/establishments/${establishmentId}/staff`, validated.data, {
      headers,
    });
    revalidatePath(`/clientes/${clientId}/establecimientos/${establishmentId}`);
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al asignar el colaborador");
  }
}
