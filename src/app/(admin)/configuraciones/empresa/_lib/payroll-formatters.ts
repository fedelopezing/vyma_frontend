import type { PayrollParameterType, ParameterValueType } from "@/@core";
import { formatPayrollValue } from "./payroll-value-format";

export * from "./payroll-value-format";

export const PARAMETER_TYPE_LABELS: Record<PayrollParameterType, string> = {
  SMLV: "Salario Mínimo (SMLV)",
  TASA_IPS_OBRERO: "Aporte IPS Obrero",
  TASA_IPS_PATRONAL: "Aporte IPS Patronal",
  LIMITE_HORAS_DIURNA: "Límite Horas Diurna",
  LIMITE_HORAS_NOCTURNA: "Límite Horas Nocturna",
  LIMITE_HORAS_MIXTA: "Límite Horas Mixta",
};

export const VALUE_TYPE_LABELS: Record<ParameterValueType, string> = {
  CURRENCY: "Moneda / Importe",
  PERCENTAGE: "Porcentaje (%)",
  HOURS: "Horas (Jornada)",
  DAYS: "Días",
};

/**
 * Formatea el valor numérico de un parámetro según su tipo (monetario, porcentaje o jornada).
 * Mantiene compatibilidad regresiva y soporta valueType.
 */
export function formatPayrollParameterValue(
  type: PayrollParameterType,
  value: number | string,
  currency = "PYG",
  valueType?: ParameterValueType,
): string {
  return formatPayrollValue(value, valueType, currency, type);
}
