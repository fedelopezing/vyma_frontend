"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import { StaffMemberSchema } from "../_types";
import type { StaffMemberFormData } from "../_types";

export async function updateStaff(id: number, data: StaffMemberFormData) {
  const headers = await getAuthHeaders();

  const validated = StaffMemberSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.patch(`/staff/${id}`, validated.data, { headers });
    revalidatePath(`/personal/${id}`);
    revalidatePath("/personal");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al actualizar el colaborador" };
  }
}
