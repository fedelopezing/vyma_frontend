/**
 * document-expiry.ts
 *
 * Utilidad pura para la evaluación de estados de vigencia y alertas de vencimiento
 * de documentos legales del Tenant.
 *
 * Reglas de negocio:
 * - Fecha '9999-12-31' o isLocked: Sin vencimiento / bloqueado (status: 'ok', daysRemaining: Infinity).
 * - Días restantes < 0: Vencido (status: 'vencido').
 * - Días restantes entre 0 y 30 inclusive: Por vencer (status: 'por_vencer').
 * - Días restantes > 30: Vigente (status: 'ok').
 */

export type DocumentExpiryStatus = "ok" | "por_vencer" | "vencido";

export interface DocumentExpiryInfo {
  status: DocumentExpiryStatus;
  daysRemaining: number;
  isLocked: boolean;
  label: string;
}

export interface ExpiryCalculationOptions {
  referenceDate?: Date | string;
  isLocked?: boolean;
}

/**
 * Normaliza una fecha a timestamp UTC a medianoche para evitar desfases de huso horario.
 */
function toMidnightUtc(dateInput: Date | string): number {
  if (typeof dateInput === "string") {
    // Tomar componente YYYY-MM-DD
    const clean = dateInput.split("T")[0];
    const parts = clean.split("-").map(Number);
    if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
      return Date.UTC(parts[0], parts[1] - 1, parts[2]);
    }
  }

  const d = new Date(dateInput);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/**
 * Calcula el estado de vencimiento de un documento legal.
 *
 * @param expiryDate Fecha de vencimiento en formato 'YYYY-MM-DD' o ISO string.
 * @param options Opciones adicionales (fecha de referencia, flag isLocked).
 */
export function getDocumentExpiryInfo(
  expiryDate: string,
  options?: ExpiryCalculationOptions,
): DocumentExpiryInfo {
  const isLockedDate = expiryDate === "9999-12-31" || Boolean(options?.isLocked);

  if (isLockedDate) {
    return {
      status: "ok",
      daysRemaining: Infinity,
      isLocked: true,
      label: "Sin vencimiento",
    };
  }

  const targetMidnight = toMidnightUtc(expiryDate);
  const refMidnight = options?.referenceDate
    ? toMidnightUtc(options.referenceDate)
    : toMidnightUtc(new Date());

  const msPerDay = 1000 * 60 * 60 * 24;
  const daysRemaining = Math.round((targetMidnight - refMidnight) / msPerDay);

  if (daysRemaining < 0) {
    const elapsedDays = Math.abs(daysRemaining);
    return {
      status: "vencido",
      daysRemaining,
      isLocked: false,
      label: elapsedDays === 1 ? "Vencido hace 1 día" : `Vencido hace ${elapsedDays} días`,
    };
  }

  if (daysRemaining <= 30) {
    let label = `Vence en ${daysRemaining} días`;
    if (daysRemaining === 0) label = "Vence hoy";
    else if (daysRemaining === 1) label = "Vence mañana";

    return {
      status: "por_vencer",
      daysRemaining,
      isLocked: false,
      label,
    };
  }

  return {
    status: "ok",
    daysRemaining,
    isLocked: false,
    label: "Vigente",
  };
}

/**
 * Determina si un documento está vencido a la fecha de referencia.
 */
export function isDocumentExpired(
  expiryDate: string,
  options?: ExpiryCalculationOptions,
): boolean {
  return getDocumentExpiryInfo(expiryDate, options).status === "vencido";
}

/**
 * Determina si un documento está por vencer (entre 0 y 30 días restantes).
 */
export function isDocumentExpiringSoon(
  expiryDate: string,
  options?: ExpiryCalculationOptions,
): boolean {
  return getDocumentExpiryInfo(expiryDate, options).status === "por_vencer";
}
