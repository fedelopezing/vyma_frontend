import type { PayrollParameterType, ParameterValueType } from "@/@core";
import { formatNumberWithDots } from "@/lib/utils";

/**
 * Convierte una cadena de hora "HH:MM" a horas decimales.
 * Ej: "08:30" -> 8.5, "07:15" -> 7.25, "08:00" -> 8
 */
export function timeStringToDecimalHours(timeStr: string): number {
  if (!timeStr || typeof timeStr !== "string") return 0;
  const parts = timeStr.trim().split(":");
  if (parts.length < 2) {
    const parsed = Number(timeStr);
    return isNaN(parsed) ? 0 : parsed;
  }
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  if (isNaN(hours) || isNaN(minutes)) return 0;
  const decimal = hours + minutes / 60;
  return Number(decimal.toFixed(4));
}

/**
 * Convierte horas decimales a cadena "HH:MM".
 * Soporta de forma segura números o cadenas numéricas (ej: 8, "8", "8.0000").
 * Ej: 8.5 -> "08:30", 8 -> "08:00", 7.25 -> "07:15"
 */
export function decimalHoursToTimeString(decimalHours: number | string): string {
  const num =
    typeof decimalHours === "number"
      ? decimalHours
      : parseFloat(String(decimalHours));

  if (isNaN(num) || num < 0) {
    return "00:00";
  }
  const totalMinutes = Math.round(num * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/**
 * Parsea un porcentaje ingresado con coma o punto decimal a número.
 * Ej: "16,5" -> 16.5, "9" -> 9
 */
export function parsePercentage(input: string | number): number {
  if (typeof input === "number") return isNaN(input) ? 0 : input;
  if (!input || typeof input !== "string") return 0;
  const normalized = input.trim().replace(",", ".");
  const num = parseFloat(normalized);
  return isNaN(num) ? 0 : num;
}

/**
 * Formatea un número porcentual mostrando coma decimal si tiene decimales.
 * Soporta números o cadenas numéricas de BD (ej: 9, "9.0000", "0.0900", "16.5000").
 * Normaliza fracciones (0 < num < 1) multiplicándolas por 100.
 * Ej: 16.5 -> "16,5", "9.0000" -> "9", "0.0900" -> "9"
 */
export function formatPercentage(value: number | string): string {
  const num = typeof value === "number" ? value : parseFloat(String(value));
  if (isNaN(num)) return "0";

  // Si la tasa fue guardada como fracción decimal (ej: 0.09 o 0.165 en vez de 9 o 16.5)
  const effectiveNum = num > 0 && num < 1 ? Number((num * 100).toFixed(4)) : num;
  const fixed = Number(effectiveNum.toFixed(2));
  return String(fixed).replace(".", ",");
}

/**
 * Determina el tipo de valor por defecto según el tipo de parámetro.
 */
export function getDefaultValueTypeForParameter(
  parameterType: PayrollParameterType,
): ParameterValueType {
  switch (parameterType) {
    case "SMLV":
      return "CURRENCY";
    case "TASA_IPS_OBRERO":
    case "TASA_IPS_PATRONAL":
      return "PERCENTAGE";
    case "LIMITE_HORAS_DIURNA":
    case "LIMITE_HORAS_NOCTURNA":
    case "LIMITE_HORAS_MIXTA":
      return "HOURS";
    default:
      return "CURRENCY";
  }
}

/**
 * Formatea el valor de un parámetro de nómina para visualización según su valueType.
 * Soporta de forma robusta tanto números nativos como cadenas numéricas devueltas por PostgreSQL numeric(18, 4).
 */
export function formatPayrollValue(
  value: number | string,
  valueType?: ParameterValueType,
  currency = "PYG",
  parameterType?: PayrollParameterType,
): string {
  const rawNum = typeof value === "number" ? value : parseFloat(String(value));
  const num = isNaN(rawNum) ? 0 : rawNum;

  const effectiveType =
    valueType ||
    (parameterType ? getDefaultValueTypeForParameter(parameterType) : "CURRENCY");

  switch (effectiveType) {
    case "CURRENCY": {
      const rounded = Math.round(num);
      return `${formatNumberWithDots(rounded)} ${currency}`;
    }
    case "PERCENTAGE":
      return `${formatPercentage(num)}%`;
    case "DAYS":
      return `${Math.round(num)} días`;
    case "HOURS":
      return `${decimalHoursToTimeString(num)} hs`;
    default:
      return `${num}`;
  }
}
