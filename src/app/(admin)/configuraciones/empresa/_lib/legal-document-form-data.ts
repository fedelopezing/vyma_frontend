/**
 * legal-document-form-data.ts
 *
 * Utilidad pura para construir el FormData en operaciones de creación y actualización
 * de documentos legales con archivos adjuntos.
 */

import { objectToFormData } from "@/lib/utils";

export interface BuildLegalDocumentFormDataOptions {
  file?: File | Blob | null;
  removeFile?: boolean | null;
}

/**
 * Construye una instancia de FormData limpiando campos vacíos y agregando
 * de forma mutuamente excluyente el archivo nuevo o la bandera removeFile.
 */
export function buildLegalDocumentFormData(
  data: Record<string, unknown>,
  options?: BuildLegalDocumentFormDataOptions,
): FormData {
  const cleanData: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    // Omite undefined, null y strings vacíos
    if (value !== undefined && value !== null && value !== "") {
      cleanData[key] = value;
    }
  }

  const formData = objectToFormData(cleanData);

  const file = options?.file;
  const hasFile = file instanceof Blob && file.size > 0;

  if (hasFile) {
    // Se adjunta el archivo nuevo y se descarta removeFile
    formData.append("file", file);
  } else if (options?.removeFile === true) {
    // Solo si no hay archivo nuevo y se marcó para eliminar
    formData.append("removeFile", "true");
  }

  return formData;
}
