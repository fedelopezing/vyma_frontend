/**
 * file-format.ts
 *
 * Utilidades para formatear tamaños de archivos y determinar tipos de adjuntos.
 */

/**
 * Formatea un tamaño en bytes a representación legible por humanos (B, KB, MB).
 */
export function formatFileSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || isNaN(bytes)) {
    return "—";
  }

  if (bytes === 0) {
    return "0 B";
  }

  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  if (i === 0) {
    return `${bytes} B`;
  }

  const formatted = (bytes / Math.pow(k, i)).toFixed(1);
  // Si termina en .0, remover el decimal redundante (ej: 1.0 KB -> 1 KB) salvo que se prefiera uniforme
  const cleanFormatted = formatted.endsWith(".0")
    ? formatted.slice(0, -2)
    : formatted;

  return `${cleanFormatted} ${sizes[i]}`;
}

/**
 * Retorna true si el tipo MIME corresponde a una imagen admitida.
 */
export function isImageMime(mime: string | null | undefined): boolean {
  if (!mime) return false;
  const normalized = mime.toLowerCase().trim();
  return (
    normalized === "image/jpeg" ||
    normalized === "image/jpg" ||
    normalized === "image/png"
  );
}

/**
 * Retorna una etiqueta corta y legible del tipo de archivo (PDF, JPG, PNG o Archivo).
 */
export function getFileKindLabel(mime: string | null | undefined): string {
  if (!mime) return "Archivo";
  const normalized = mime.toLowerCase().trim();
  if (normalized === "application/pdf") return "PDF";
  if (normalized === "image/jpeg" || normalized === "image/jpg") return "JPG";
  if (normalized === "image/png") return "PNG";
  return "Archivo";
}
