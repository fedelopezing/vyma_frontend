"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";
import { ClientContractSchema } from "../_types";
import type { ClientContractFormData } from "../_types";

export async function updateContract(
  clientId: string,
  establishmentId: string,
  id: string,
  data: ClientContractFormData,
): Promise<ActionResult> {
  const headers = await getAuthHeaders();

  const validated = ClientContractSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    await api.patch(
      `/clients/${clientId}/establishments/${establishmentId}/contracts/${id}`,
      validated.data,
      { headers },
    );
    revalidatePath(`/clientes/${clientId}/establecimientos/${establishmentId}`);
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el contrato");
  }
}
