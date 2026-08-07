"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import { UpdateStaffStatusSchema } from "../_types";
import type { UpdateStaffStatusFormData } from "../_types";

export async function updateStaffStatus(id: number, data: UpdateStaffStatusFormData) {
  const headers = await getAuthHeaders();

  const validated = UpdateStaffStatusSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.patch(`/staff/${id}/status`, validated.data, { headers });
    revalidatePath(`/personal/${id}`);
    revalidatePath("/personal");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al actualizar el estado" };
  }
}
