"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { UpdateStaffStatusSchema } from "../_types";
import type { UpdateStaffStatusFormData } from "../_types";

export async function updateStaffStatus(id: number, data: UpdateStaffStatusFormData) {
  const headers = await getAuthHeaders();

  const validated = UpdateStaffStatusSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    const res = await api.patch(
      `/staff/${id}/status`,
      { status: validated.data.status },
      { headers },
    );
    revalidatePath(`/personal/${id}`);
    revalidatePath("/personal");
    revalidatePath("/clientes", "layout");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el estado del colaborador");
  }
}
