import type { LegalDocumentType } from "@/@core";

export const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  CEDULA_TRIBUTARIA: "Cédula Tributaria (SET)",
  CONSTANCIA_SET: "Constancia de RUC",
  DECLARACION_RENTA_101: "Declaración Renta (Form 101)",
};

export function formatDocumentTypeLabel(type: LegalDocumentType | string): string {
  return DOCUMENT_TYPE_LABELS[type] || type;
}
