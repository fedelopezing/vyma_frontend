"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";

export async function deleteStaff(id: number) {
  const headers = await getAuthHeaders();

  try {
    await api.delete(`/staff/${id}`, { headers });
    revalidatePath("/personal");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al eliminar el colaborador" };
  }
}
