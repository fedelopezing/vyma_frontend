import { StaffGender, ContractType, PaymentType } from "@/@core";

/**
 * Formatea una cédula de identidad con puntos de miles (ej: 4987654 -> 4.987.654)
 */
export function formatNationalId(id?: string | null): string {
  if (!id) return "-";
  const clean = id.replace(/\D/g, "");
  if (!clean) return id;
  return new Intl.NumberFormat("es-PY").format(Number(clean));
}

/**
 * Formatea números enteros con separadores de miles para inputs en tiempo real (ej: 3000000 -> 3.000.000)
 */
export function formatNumberWithDots(val?: number | string | null): string {
  if (val === undefined || val === null || val === "") return "";
  const clean = String(val).replace(/\D/g, "");
  if (!clean) return "";
  return new Intl.NumberFormat("es-PY").format(Number(clean));
}

/**
 * Parsea un string formateado con puntos a un número flotante/entero (ej: "3.000.000" -> 3000000)
 */
export function parseFormattedNumber(val?: string | null): number {
  if (!val) return 0;
  const clean = val.replace(/\./g, "").replace(/,/g, ".");
  return Number(clean) || 0;
}

/**
 * Etiquetas formateadas para Género
 */
export const GENDER_LABELS: Record<string, string> = {
  [StaffGender.MALE]: "Masculino",
  [StaffGender.FEMALE]: "Femenino",
  [StaffGender.OTHER]: "Otro",
};

export function formatGender(gender?: string | null): string {
  if (!gender) return "-";
  return GENDER_LABELS[gender] ?? gender;
}

/**
 * Etiquetas formateadas para Tipo de Contrato
 */
export const CONTRACT_TYPE_LABELS: Record<string, string> = {
  [ContractType.FULL_TIME]: "Tiempo Completo",
  [ContractType.PART_TIME]: "Medio Tiempo",
  [ContractType.CASUAL]: "Ocasional / Eventual",
  [ContractType.CONTRACTOR]: "Contratista / Servicios",
};

export function formatContractType(type?: string | null): string {
  if (!type) return "-";
  return CONTRACT_TYPE_LABELS[type] ?? type;
}

/**
 * Etiquetas formateadas para Tipo de Pago
 */
export const PAYMENT_TYPE_LABELS: Record<string, string> = {
  [PaymentType.MONTHLY]: "Mensual",
  [PaymentType.BIWEEKLY]: "Quincenal",
  [PaymentType.HOURLY]: "Por Hora",
};

export function formatPaymentType(type?: string | null): string {
  if (!type) return "-";
  return PAYMENT_TYPE_LABELS[type] ?? type;
}

/**
 * Limpia un número de teléfono y genera el enlace directo a WhatsApp Web/App (https://wa.me/...)
 */
export function getWhatsAppLink(phone?: string | null): string | null {
  if (!phone) return null;
  let clean = phone.replace(/\D/g, "");
  if (!clean) return null;

  if (clean.startsWith("0")) {
    clean = "595" + clean.slice(1);
  } else if (!clean.startsWith("595") && clean.length <= 9) {
    clean = "595" + clean;
  }

  return `https://wa.me/${clean}`;
}
