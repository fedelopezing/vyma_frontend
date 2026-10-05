"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError, validateActionInput } from "@/lib";
import {
  CreateLegalRepresentativeSchema,
  UpdateLegalRepresentativeSchema,
  type CreateLegalRepresentativeFormData,
  type UpdateLegalRepresentativeFormData,
} from "../_schemas";
import type { ActionResult, LegalRepresentative } from "@/@core";

const MODULE_PATH = "/configuraciones/empresa";

/**
 * Obtiene la lista de Representantes Legales del Tenant.
 */
export async function getRepresentatives(): Promise<
  ActionResult<LegalRepresentative[]>
> {
  try {
    const headers = await getAuthHeaders();
    const res = await api.get<LegalRepresentative[]>(
      "/tenant-config/legal-representatives",
      { headers },
    );
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al obtener representantes legales");
  }
}

/**
 * Crea un nuevo Representante Legal.
 */
export async function createRepresentative(
  data: CreateLegalRepresentativeFormData,
): Promise<ActionResult<LegalRepresentative>> {
  const validation = validateActionInput(
    CreateLegalRepresentativeSchema,
    data,
    "Datos del representante inválidos",
  );
  if (!validation.success) return validation.errorResponse;

  try {
    const headers = await getAuthHeaders();
    const res = await api.post<LegalRepresentative>(
      "/tenant-config/legal-representatives",
      validation.data,
      { headers },
    );
    revalidatePath(MODULE_PATH);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al crear el representante legal");
  }
}

/**
 * Actualiza un Representante Legal existente.
 */
export async function updateRepresentative(
  id: string,
  data: UpdateLegalRepresentativeFormData,
): Promise<ActionResult<LegalRepresentative>> {
  const validation = validateActionInput(
    UpdateLegalRepresentativeSchema,
    data,
    "Datos de actualización inválidos",
  );
  if (!validation.success) return validation.errorResponse;

  try {
    const headers = await getAuthHeaders();
    const res = await api.put<LegalRepresentative>(
      `/tenant-config/legal-representatives/${id}`,
      validation.data,
      { headers },
    );
    revalidatePath(MODULE_PATH);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el representante legal");
  }
}

/**
 * Elimina un Representante Legal por ID.
 */
export async function deleteRepresentative(
  id: string,
): Promise<ActionResult<void>> {
  try {
    const headers = await getAuthHeaders();
    await api.delete(`/tenant-config/legal-representatives/${id}`, { headers });
    revalidatePath(MODULE_PATH);
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al eliminar el representante legal");
  }
}
