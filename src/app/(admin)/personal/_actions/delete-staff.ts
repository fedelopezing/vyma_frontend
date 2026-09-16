"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";

export async function deleteStaff(id: number) {
  const headers = await getAuthHeaders();

  try {
    await api.delete(`/staff/${id}`, { headers });
    revalidatePath("/personal");
    revalidatePath(`/personal/${id}`);
    revalidatePath("/clientes", "layout");
    return { success: true };
  } catch (error) {
    return handleActionError(error, "Error al eliminar el colaborador");
  }
}
