"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError, validateActionInput } from "@/lib";
import {
  CreateLegalDocumentSchema,
  UpdateLegalDocumentSchema,
  type CreateLegalDocumentFormData,
  type UpdateLegalDocumentFormData,
} from "../_schemas";
import type { ActionResult, LegalDocument } from "@/@core";

const MODULE_PATH = "/configuraciones/empresa";

/**
 * Obtiene la lista de Documentos Legales del Tenant.
 */
export async function getLegalDocuments(): Promise<ActionResult<LegalDocument[]>> {
  try {
    const headers = await getAuthHeaders();
    const res = await api.get<LegalDocument[]>("/tenant-config/legal-documents", {
      headers,
    });
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al obtener los documentos legales");
  }
}

/**
 * Registra un nuevo Documento Legal.
 */
export async function createLegalDocument(
  data: CreateLegalDocumentFormData,
): Promise<ActionResult<LegalDocument>> {
  const validation = validateActionInput(
    CreateLegalDocumentSchema,
    data,
    "Datos del documento inválidos",
  );
  if (!validation.success) return validation.errorResponse;

  try {
    const headers = await getAuthHeaders();
    const res = await api.post<LegalDocument>(
      "/tenant-config/legal-documents",
      validation.data,
      { headers },
    );
    revalidatePath(MODULE_PATH);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al registrar el documento legal");
  }
}

/**
 * Actualiza un Documento Legal existente.
 * Nota: Si el documento tiene vencimiento bloqueado (isExpiryLocked), el backend responderá 422.
 */
export async function updateLegalDocument(
  id: string,
  data: UpdateLegalDocumentFormData,
): Promise<ActionResult<LegalDocument>> {
  const validation = validateActionInput(
    UpdateLegalDocumentSchema,
    data,
    "Datos de actualización inválidos",
  );
  if (!validation.success) return validation.errorResponse;

  try {
    const headers = await getAuthHeaders();
    const res = await api.patch<LegalDocument>(
      `/tenant-config/legal-documents/${id}`,
      validation.data,
      { headers },
    );
    revalidatePath(MODULE_PATH);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el documento legal");
  }
}

/**
 * Elimina un Documento Legal por ID.
 */
export async function deleteLegalDocument(
  id: string,
): Promise<ActionResult<void>> {
  try {
    const headers = await getAuthHeaders();
    await api.delete(`/tenant-config/legal-documents/${id}`, { headers });
    revalidatePath(MODULE_PATH);
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al eliminar el documento legal");
  }
}
