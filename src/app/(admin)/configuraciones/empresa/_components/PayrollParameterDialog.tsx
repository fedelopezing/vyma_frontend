"use client";

import React from "react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EntityDialog } from "./shared";
import { PayrollParameterDetailView } from "./PayrollParameterDetailView";
import { PayrollParameterValueField } from "./PayrollParameterValueField";
import { usePayrollParameterForm } from "../_hooks/use-payroll-parameter-form";
import type { PayrollParameter, ParameterValueType } from "@/@core";
import { Loader2, Plus, Sparkles, Sliders } from "lucide-react";

export interface PayrollParameterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parameter?: PayrollParameter | null;
  mode?: "create" | "view";
  onSuccess?: () => void;
}

export const PayrollParameterDialog: React.FC<PayrollParameterDialogProps> = ({
  open,
  onOpenChange,
  parameter,
  mode = "create",
  onSuccess,
}) => {
  const {
    form,
    isPending,
    selectedValueType,
    handleParamTypeChange,
    handleValueTypeChange,
    onSubmit,
  } = usePayrollParameterForm({
    onSuccess,
    onClose: () => onOpenChange(false),
  });

  const {
    register,
    control,
    formState: { errors },
  } = form;

  if (mode === "view" && parameter) {
    return (
      <EntityDialog
        open={open}
        onOpenChange={onOpenChange}
        title="Detalle del Parámetro Legal"
        description="Parámetro normativo inmutable para el motor de liquidación de nóminas."
        icon={<Sliders className="w-5 h-5" />}
        maxWidth="md"
      >
        <PayrollParameterDetailView parameter={parameter} onClose={() => onOpenChange(false)} />
      </EntityDialog>
    );
  }

  return (
    <EntityDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Nueva Vigencia de Parámetro"
      description="Los parámetros son inmutables. Al registrar un nuevo valor con fecha futura o actual, el motor de nómina aplicará la vigencia automáticamente."
      icon={<Sparkles className="w-5 h-5" />}
      maxWidth="md"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {/* Tipo de Parámetro */}
        <div className="space-y-1.5">
          <Label htmlFor="parameterType" className="text-sm font-medium">
            Tipo de Parámetro <span className="text-destructive">*</span>
          </Label>
          <Controller
            name="parameterType"
            control={control}
            render={({ field }) => (
              <Select
                onValueChange={handleParamTypeChange}
                value={field.value}
                disabled={isPending}
              >
                <SelectTrigger id="parameterType" className="w-full">
                  <SelectValue placeholder="Seleccione el parámetro" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SMLV">Salario Mínimo Legal Vigente (SMLV)</SelectItem>
                  <SelectItem value="TASA_IPS_OBRERO">Tasa Aporte IPS Obrero (9%)</SelectItem>
                  <SelectItem value="TASA_IPS_PATRONAL">
                    Tasa Aporte IPS Patronal (16.5%)
                  </SelectItem>
                  <SelectItem value="LIMITE_HORAS_DIURNA">Límite Horas Diurna (8hs)</SelectItem>
                  <SelectItem value="LIMITE_HORAS_NOCTURNA">Límite Horas Nocturna (7hs)</SelectItem>
                  <SelectItem value="LIMITE_HORAS_MIXTA">Límite Horas Mixta (7.5hs)</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.parameterType && (
            <p className="text-xs text-destructive">{errors.parameterType.message}</p>
          )}
        </div>

        {/* Formato del Valor */}
        <div className="space-y-1.5">
          <Label htmlFor="valueType" className="text-sm font-medium">
            Formato del Valor
          </Label>
          <Controller
            name="valueType"
            control={control}
            render={({ field }) => (
              <Select
                onValueChange={(val) => handleValueTypeChange(val as ParameterValueType)}
                value={field.value || selectedValueType}
                disabled={isPending}
              >
                <SelectTrigger id="valueType" className="w-full">
                  <SelectValue placeholder="Seleccione el formato" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CURRENCY">Moneda / Importe (Gs. con miles)</SelectItem>
                  <SelectItem value="PERCENTAGE">Porcentaje (% con coma decimal)</SelectItem>
                  <SelectItem value="DAYS">Días (Número entero)</SelectItem>
                  <SelectItem value="HOURS">Horas (Formato HH:MM)</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        {/* Campo de Entrada de Valor Reactivo */}
        <PayrollParameterValueField
          control={control}
          errors={errors}
          selectedValueType={selectedValueType}
          isPending={isPending}
        />

        {/* Moneda (visible únicamente para CURRENCY) */}
        {selectedValueType === "CURRENCY" && (
          <div className="space-y-1.5">
            <Label htmlFor="currency" className="text-sm font-medium">
              Moneda
            </Label>
            <Input
              id="currency"
              {...register("currency")}
              disabled={isPending}
              placeholder="PYG"
              maxLength={3}
              className="uppercase font-mono"
            />
          </div>
        )}

        {/* Fecha de Vigencia */}
        <div className="space-y-1.5">
          <Label htmlFor="effectiveDate" className="text-sm font-medium">
            Inicio de Vigencia <span className="text-destructive">*</span>
          </Label>
          <Controller
            name="effectiveDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                id="effectiveDate"
                value={field.value}
                onChange={field.onChange}
                disabled={isPending}
                placeholder="Seleccionar fecha de vigencia"
              />
            )}
          />
          {errors.effectiveDate && (
            <p className="text-xs text-destructive">{errors.effectiveDate.message}</p>
          )}
        </div>

        {/* Descripción / Justificación */}
        <div className="space-y-1.5">
          <Label htmlFor="description" className="text-sm font-medium">
            Justificación / Decreto Oficial
          </Label>
          <Input
            id="description"
            {...register("description")}
            disabled={isPending}
            placeholder="Ej: Decreto del Poder Ejecutivo N° 1234/2024"
          />
        </div>

        {/* Botones de Acción */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isPending} className="gap-2 min-w-32">
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Registrando...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Registrar Vigencia</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </EntityDialog>
  );
};
