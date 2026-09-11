"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError, objectToFormData } from "@/lib";
import type { ActionResult } from "@/@core";
import { ClientContractSchema } from "../_types";
import type { ClientContractFormData } from "../_types";

export async function createContract(
  clientId: string,
  establishmentId: string,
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
    const formData = objectToFormData(validated.data, { exclude: ["removeFile"] });

    await api.post(
      `/clients/${clientId}/establishments/${establishmentId}/contracts`,
      formData,
      {
        headers: {
          ...headers,
          "Content-Type": "multipart/form-data",
        },
      },
    );
    revalidatePath(`/clientes/${clientId}/establecimientos/${establishmentId}`);
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al crear el contrato");
  }
}
