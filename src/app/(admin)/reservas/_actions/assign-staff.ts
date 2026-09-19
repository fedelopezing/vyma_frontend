"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { AssignStaffSchema, type AssignStaffFormData } from "../_types";
import type { ActionResult, Reservation } from "@/@core";

export async function assignStaff(
  id: string,
  data: AssignStaffFormData,
): Promise<ActionResult<Reservation>> {
  const validated = AssignStaffSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos de asignación de personal inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const headers = await getAuthHeaders();
    const res = await api.patch<Reservation>(
      `/reservations/${id}/assign-staff`,
      validated.data,
      { headers },
    );
    revalidatePath("/reservas");
    revalidatePath(`/reservas/${id}`);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al asignar el personal");
  }
}
