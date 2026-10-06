"use client";

import React, { useState } from "react";
import { Controller, type Control, type FieldErrors } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ParameterValueType } from "@/@core";
import type { CreatePayrollParameterFormData } from "../_schemas/payroll-parameter.schema";
import { formatNumberWithDots } from "@/lib";
import {
  parsePercentage,
  formatPercentage,
  decimalHoursToTimeString,
  timeStringToDecimalHours,
} from "../_lib/payroll-formatters";

interface PayrollParameterValueFieldProps {
  control: Control<CreatePayrollParameterFormData>;
  errors: FieldErrors<CreatePayrollParameterFormData>;
  selectedValueType: ParameterValueType;
  isPending?: boolean;
}

interface LeafInputProps {
  value: number;
  onChange: (val: number) => void;
  disabled?: boolean;
  hasError?: boolean;
}

const CurrencyInput: React.FC<LeafInputProps> = ({
  value,
  onChange,
  disabled,
  hasError,
}) => {
  return (
    <Input
      id="value"
      type="text"
      inputMode="numeric"
      placeholder="Ej: 2.798.309"
      disabled={disabled}
      className={hasError ? "border-destructive font-mono" : "font-mono"}
      value={value > 0 ? formatNumberWithDots(value) : ""}
      onChange={(e) => {
        const clean = e.target.value.replace(/\D/g, "");
        onChange(clean === "" ? 0 : Number(clean));
      }}
    />
  );
};

const PercentageInput: React.FC<LeafInputProps> = ({
  value,
  onChange,
  disabled,
  hasError,
}) => {
  const [localText, setLocalText] = useState(() =>
    value > 0 ? formatPercentage(value) : "",
  );

  return (
    <div className="relative">
      <Input
        id="value"
        type="text"
        inputMode="decimal"
        placeholder="Ej: 16,5 o 9"
        disabled={disabled}
        className={hasError ? "border-destructive font-mono pr-8" : "font-mono pr-8"}
        value={localText}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^0-9,.]/g, "");
          setLocalText(raw);
          onChange(raw === "" ? 0 : parsePercentage(raw));
        }}
      />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-mono">
        %
      </span>
    </div>
  );
};

const DaysInput: React.FC<LeafInputProps> = ({
  value,
  onChange,
  disabled,
  hasError,
}) => {
  return (
    <div className="relative">
      <Input
        id="value"
        type="text"
        inputMode="numeric"
        placeholder="Ej: 30"
        disabled={disabled}
        className={hasError ? "border-destructive font-mono pr-14" : "font-mono pr-14"}
        value={value > 0 ? String(value) : ""}
        onChange={(e) => {
          const clean = e.target.value.replace(/\D/g, "");
          onChange(clean === "" ? 0 : parseInt(clean, 10));
        }}
      />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-medium">
        días
      </span>
    </div>
  );
};

const HoursInput: React.FC<LeafInputProps> = ({
  value,
  onChange,
  disabled,
  hasError,
}) => {
  const timeStr = value > 0 ? decimalHoursToTimeString(value) : "08:00";

  return (
    <div className="relative">
      <Input
        id="value"
        type="time"
        disabled={disabled}
        className={hasError ? "border-destructive font-mono pr-12" : "font-mono pr-12"}
        value={timeStr}
        onChange={(e) => {
          const val = e.target.value;
          onChange(val ? timeStringToDecimalHours(val) : 0);
        }}
      />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono">
        hs
      </span>
    </div>
  );
};

export const PayrollParameterValueField: React.FC<PayrollParameterValueFieldProps> = ({
  control,
  errors,
  selectedValueType,
  isPending,
}) => {
  const labelText =
    selectedValueType === "CURRENCY"
      ? "Importe Numérico"
      : selectedValueType === "PERCENTAGE"
        ? "Porcentaje de Aporte (%)"
        : selectedValueType === "DAYS"
          ? "Cantidad de Días"
          : "Horas de Jornada";

  return (
    <div className="space-y-1.5">
      <Label htmlFor="value" className="text-sm font-medium">
        {labelText} <span className="text-destructive">*</span>
      </Label>
      <Controller
        name="value"
        control={control}
        render={({ field }) => {
          const val = typeof field.value === "number" && !isNaN(field.value) ? field.value : 0;
          const hasError = Boolean(errors.value);

          switch (selectedValueType) {
            case "CURRENCY":
              return (
                <CurrencyInput
                  value={val}
                  onChange={field.onChange}
                  disabled={isPending}
                  hasError={hasError}
                />
              );
            case "PERCENTAGE":
              return (
                <PercentageInput
                  key={selectedValueType}
                  value={val}
                  onChange={field.onChange}
                  disabled={isPending}
                  hasError={hasError}
                />
              );
            case "DAYS":
              return (
                <DaysInput
                  value={val}
                  onChange={field.onChange}
                  disabled={isPending}
                  hasError={hasError}
                />
              );
            case "HOURS":
              return (
                <HoursInput
                  value={val}
                  onChange={field.onChange}
                  disabled={isPending}
                  hasError={hasError}
                />
              );
            default:
              return (
                <CurrencyInput
                  value={val}
                  onChange={field.onChange}
                  disabled={isPending}
                  hasError={hasError}
                />
              );
          }
        }}
      />
      {errors.value && (
        <p className="text-xs text-destructive">{errors.value.message}</p>
      )}
    </div>
  );
};
