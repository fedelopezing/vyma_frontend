"use server";

import axios from "axios";
import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError, validateActionInput } from "@/lib";
import {
  CreateLegalProfileSchema,
  UpdateLegalProfileSchema,
  type CreateLegalProfileFormData,
  type UpdateLegalProfileFormData,
} from "../_schemas";
import type { ActionResult, LegalProfile } from "@/@core";

const MODULE_PATH = "/configuraciones/empresa";

/**
 * Obtiene el Perfil Legal del Tenant activo.
 * Si el backend responde 404, retorna data: null (modo creación en UI).
 */
export async function getLegalProfile(): Promise<ActionResult<LegalProfile | null>> {
  try {
    const headers = await getAuthHeaders();
    const res = await api.get<LegalProfile>("/tenant-config/legal-profile", { headers });
    return { success: true, data: res.data };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return { success: true, data: null };
    }
    return handleActionError(error, "Error al consultar el perfil legal");
  }
}

/**
 * Guarda (crea o actualiza) el Perfil Legal del Tenant.
 * Si isUpdate es true, ejecuta PUT /tenant-config/legal-profile; si false, ejecuta POST.
 */
export async function saveLegalProfile(
  data: CreateLegalProfileFormData | UpdateLegalProfileFormData,
  isUpdate = false,
): Promise<ActionResult<LegalProfile>> {
  const schema = isUpdate ? UpdateLegalProfileSchema : CreateLegalProfileSchema;
  const validation = validateActionInput(schema, data, "Datos del perfil legal inválidos");
  if (!validation.success) return validation.errorResponse;

  try {
    const headers = await getAuthHeaders();
    const res = isUpdate
      ? await api.put<LegalProfile>("/tenant-config/legal-profile", validation.data, {
          headers,
        })
      : await api.post<LegalProfile>("/tenant-config/legal-profile", validation.data, {
          headers,
        });

    revalidatePath(MODULE_PATH);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al guardar el perfil legal");
  }
}
