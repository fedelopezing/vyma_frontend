"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import { ClientSchema } from "../_types";
import type { ClientFormData } from "../_types";

export async function createClient(data: ClientFormData) {
  const headers = await getAuthHeaders();

  const validated = ClientSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    const res = await api.post("/clients", validated.data, { headers });
    revalidatePath("/clientes");
    return { success: true, data: res.data };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al crear el cliente" };
  }
}
