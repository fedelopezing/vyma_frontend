"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";

export async function deleteClient(id: string) {
  const headers = await getAuthHeaders();
  try {
    await api.delete(`/clients/${id}`, { headers });
    revalidatePath("/clientes");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al eliminar el cliente" };
  }
}
