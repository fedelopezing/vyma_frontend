import type { PayrollParameterType } from "@/@core";
import { formatNumberWithDots } from "@/lib/utils";

export const PARAMETER_TYPE_LABELS: Record<PayrollParameterType, string> = {
  SMLV: "Salario Mínimo (SMLV)",
  TASA_IPS_OBRERO: "Aporte IPS Obrero",
  TASA_IPS_PATRONAL: "Aporte IPS Patronal",
  LIMITE_HORAS_DIURNA: "Límite Horas Diurna",
  LIMITE_HORAS_NOCTURNA: "Límite Horas Nocturna",
  LIMITE_HORAS_MIXTA: "Límite Horas Mixta",
};

/**
 * Formatea el valor numérico de un parámetro según su tipo (monetario, porcentaje o jornada).
 */
export function formatPayrollParameterValue(
  type: PayrollParameterType,
  value: number,
  currency = "PYG",
): string {
  if (type === "TASA_IPS_OBRERO" || type === "TASA_IPS_PATRONAL") {
    return `${value}%`;
  }
  if (type === "SMLV") {
    return `${formatNumberWithDots(value)} ${currency}`;
  }
  return `${value} hs`;
}
