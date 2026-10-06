/**
 * file-validation.ts
 *
 * Utilidades puras de validación de archivos adjuntos para documentos legales.
 * Reglas de negocio:
 * - Formatos permitidos: PDF, JPG, PNG (application/pdf, image/jpeg, image/png)
 * - Tamaño máximo: 5 MB (5 * 1024 * 1024 bytes)
 * - Tamaño mínimo: > 0 bytes (no se permiten archivos vacíos)
 */

export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
] as const;

export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

export interface MinimalFileLike {
  size: number;
  type: string;
}

/**
 * Valida un archivo adjunto contra las restricciones de formato y tamaño.
 * Si file es null o undefined, se considera válido (el archivo es opcional).
 */
export function validateAttachment(
  file?: MinimalFileLike | null
): FileValidationResult {
  if (!file) {
    return { isValid: true };
  }

  if (file.size <= 0) {
    return {
      isValid: false,
      error: "El archivo está vacío",
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      isValid: false,
      error: "El archivo supera los 5 MB",
    };
  }

  const isAllowedMime = ALLOWED_MIME_TYPES.includes(
    file.type as AllowedMimeType
  );

  if (!isAllowedMime) {
    return {
      isValid: false,
      error: "Formato no permitido (solo PDF, JPG o PNG)",
    };
  }

  return { isValid: true };
}
