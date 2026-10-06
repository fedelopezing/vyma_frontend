import type { IpsRiskCategory } from "../_types";
import type { StatusVariant } from "../_components/shared/StatusBadge";

export const RISK_CATEGORY_LABELS: Record<IpsRiskCategory, string> = {
  MINIMO: "Mínimo (Riesgo 1)",
  BAJO: "Bajo (Riesgo 2)",
  MEDIO: "Medio (Riesgo 3)",
  ALTO: "Alto (Riesgo 4)",
  MUY_ALTO: "Muy Alto (Riesgo 5)",
};

export const RISK_CATEGORY_BADGE_VARIANTS: Record<IpsRiskCategory, StatusVariant> = {
  MINIMO: "active",
  BAJO: "active",
  MEDIO: "upcoming",
  ALTO: "expiring",
  MUY_ALTO: "expired",
};

export function formatRiskCategory(category?: IpsRiskCategory | null): string {
  if (!category) return "Sin especificar";
  return RISK_CATEGORY_LABELS[category] || category;
}
