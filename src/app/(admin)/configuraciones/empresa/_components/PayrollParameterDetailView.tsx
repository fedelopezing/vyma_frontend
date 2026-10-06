"use client";

import React from "react";
import type { PayrollParameter } from "@/@core";
import { Button } from "@/components/ui/button";
import { PropertyList, PropertyItem, StatusBadge } from "./shared";
import {
  PARAMETER_TYPE_LABELS,
  VALUE_TYPE_LABELS,
  formatPayrollValue,
  getDefaultValueTypeForParameter,
} from "../_lib/payroll-formatters";
import { formatDate } from "@/lib";

export interface PayrollParameterDetailViewProps {
  parameter: PayrollParameter;
  onClose: () => void;
}

export const PayrollParameterDetailView: React.FC<PayrollParameterDetailViewProps> = ({
  parameter,
  onClose,
}) => {
  const isFuture = new Date(parameter.effectiveDate) > new Date();
  const effectiveType =
    parameter.valueType ||
    getDefaultValueTypeForParameter(parameter.parameterType);

  const unitLabel =
    effectiveType === "CURRENCY"
      ? parameter.currency
      : effectiveType === "HOURS"
        ? "Horas (hs)"
        : effectiveType === "PERCENTAGE"
          ? "Porcentaje (%)"
          : "Días";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-border/40">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-foreground">
            {PARAMETER_TYPE_LABELS[parameter.parameterType] || parameter.parameterType}
          </h3>
          <p className="text-xl font-bold font-mono tabular-nums text-primary mt-1">
            {formatPayrollValue(
              parameter.value,
              parameter.valueType,
              parameter.currency,
              parameter.parameterType,
            )}
          </p>
        </div>
        <StatusBadge
          status={isFuture ? "upcoming" : "active"}
          label={isFuture ? "Vigencia Futura" : "Vigencia Activa"}
          showDot
        />
      </div>

      <PropertyList columns={2}>
        <PropertyItem
          label="Tipo de Parámetro"
          value={PARAMETER_TYPE_LABELS[parameter.parameterType] || parameter.parameterType}
        />
        <PropertyItem
          label="Tipo de Valor"
          value={VALUE_TYPE_LABELS[effectiveType] || effectiveType}
        />
        <PropertyItem
          label="Unidad / Moneda"
          value={unitLabel}
          mono
        />
        <PropertyItem
          label="Inicio de Vigencia"
          value={formatDate(parameter.effectiveDate)}
          mono
        />
        <PropertyItem
          label="Registrado el"
          value={formatDate(parameter.createdAt)}
          mono
        />
        <PropertyItem
          label="Justificación / Norma"
          value={parameter.description || "Sin descripción"}
          className="col-span-2"
        />
      </PropertyList>

      <div className="flex justify-end pt-4 border-t border-border/40">
        <Button type="button" variant="outline" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    </div>
  );
};
