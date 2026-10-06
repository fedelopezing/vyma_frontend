"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError, validateActionInput } from "@/lib";
import {
  CreateLegalDocumentSchema,
  UpdateLegalDocumentSchema,
  LegalDocumentAttachmentSchema,
  type CreateLegalDocumentFormData,
  type UpdateLegalDocumentFormData,
} from "../_schemas";
import { buildLegalDocumentFormData } from "../_lib/legal-document-form-data";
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
 * Registra un nuevo Documento Legal con archivo adjunto opcional.
 */
export async function createLegalDocument(
  data: FormData | (CreateLegalDocumentFormData & { file?: File | Blob | null }),
): Promise<ActionResult<LegalDocument>> {
  let textData: Record<string, unknown> = {};
  let file: File | Blob | null = null;

  if (data instanceof FormData) {
    for (const [key, value] of data.entries()) {
      if (key === "file") {
        if (value instanceof Blob && value.size > 0) {
          file = value;
        }
      } else {
        textData[key] = value;
      }
    }
  } else {
    textData = { ...data };
    delete textData.file;
    if (data.file instanceof Blob && data.file.size > 0) {
      file = data.file;
    }
  }

  const validation = validateActionInput(
    CreateLegalDocumentSchema,
    textData,
    "Datos del documento inválidos",
  );
  if (!validation.success) return validation.errorResponse;

  const fileValidation = LegalDocumentAttachmentSchema.safeParse(file);
  if (!fileValidation.success) {
    return {
      success: false,
      statusCode: 422,
      error:
        fileValidation.error.errors[0]?.message ||
        "El archivo adjunto no es válido",
    };
  }

  try {
    const headers = await getAuthHeaders();
    const payload = buildLegalDocumentFormData(validation.data, { file });

    const res = await api.post<LegalDocument>(
      "/tenant-config/legal-documents",
      payload,
      {
        headers: {
          ...headers,
          "Content-Type": "multipart/form-data",
        },
      },
    );
    revalidatePath(MODULE_PATH);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al registrar el documento legal");
  }
}

/**
 * Actualiza un Documento Legal existente con reemplazo o eliminación de archivo opcional.
 * Nota: Si el documento tiene vencimiento bloqueado (isExpiryLocked), el backend responderá 422.
 */
export async function updateLegalDocument(
  id: string,
  data: FormData | (UpdateLegalDocumentFormData & { file?: File | Blob | null }),
): Promise<ActionResult<LegalDocument>> {
  let textData: Record<string, unknown> = {};
  let file: File | Blob | null = null;
  let removeFile: boolean | undefined = undefined;

  if (data instanceof FormData) {
    for (const [key, value] of data.entries()) {
      if (key === "file") {
        if (value instanceof Blob && value.size > 0) {
          file = value;
        }
      } else if (key === "removeFile") {
        removeFile = value === "true";
      } else {
        textData[key] = value;
      }
    }
  } else {
    textData = { ...data };
    delete textData.file;
    removeFile = data.removeFile;
    if (data.file instanceof Blob && data.file.size > 0) {
      file = data.file;
    }
  }

  const validation = validateActionInput(
    UpdateLegalDocumentSchema,
    { ...textData, removeFile },
    "Datos de actualización inválidos",
  );
  if (!validation.success) return validation.errorResponse;

  const fileValidation = LegalDocumentAttachmentSchema.safeParse(file);
  if (!fileValidation.success) {
    return {
      success: false,
      statusCode: 422,
      error:
        fileValidation.error.errors[0]?.message ||
        "El archivo adjunto no es válido",
    };
  }

  try {
    const headers = await getAuthHeaders();
    const payload = buildLegalDocumentFormData(validation.data, {
      file,
      removeFile: validation.data.removeFile,
    });

    const res = await api.patch<LegalDocument>(
      `/tenant-config/legal-documents/${id}`,
      payload,
      {
        headers: {
          ...headers,
          "Content-Type": "multipart/form-data",
        },
      },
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
