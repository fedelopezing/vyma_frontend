"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import { ClientSchema } from "../_types";
import type { ClientFormData } from "../_types";

export async function updateClient(id: string, data: ClientFormData) {
  const headers = await getAuthHeaders();

  const validated = ClientSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.patch(`/clients/${id}`, validated.data, { headers });
    revalidatePath(`/clientes/${id}`);
    revalidatePath("/clientes");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al actualizar el cliente" };
  }
}
