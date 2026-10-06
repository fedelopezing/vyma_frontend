"use client";

import React, { useTransition } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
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
import {
  EntityDialog,
  PropertyList,
  PropertyItem,
  StatusBadge,
} from "./shared";
import {
  CreatePayrollParameterSchema,
  type CreatePayrollParameterFormData,
} from "../_types";
import { createPayrollParameter } from "../_actions";
import {
  PARAMETER_TYPE_LABELS,
  formatPayrollParameterValue,
} from "../_lib/payroll-formatters";
import type { PayrollParameter } from "@/@core";
import { formatDate, formatNumberWithDots } from "@/lib";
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
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreatePayrollParameterFormData>({
    resolver: zodResolver(CreatePayrollParameterSchema),
    defaultValues: {
      parameterType: "SMLV",
      value: "" as unknown as number,
      currency: "PYG",
      effectiveDate: new Date().toISOString().split("T")[0],
      description: "",
    },
  });

  const selectedType = useWatch({ control, name: "parameterType" });
  const isIpsRate =
    selectedType === "TASA_IPS_OBRERO" || selectedType === "TASA_IPS_PATRONAL";

  const onSubmit = (data: CreatePayrollParameterFormData) => {
    startTransition(async () => {
      const res = await createPayrollParameter(data);
      if (res.success) {
        toast.success("Nueva vigencia del parámetro creada correctamente");
        reset();
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(res.error || "Error al crear vigencia");
      }
    });
  };

  if (mode === "view" && parameter) {
    const isFuture = new Date(parameter.effectiveDate) > new Date();

    return (
      <EntityDialog
        open={open}
        onOpenChange={onOpenChange}
        title="Detalle del Parámetro Legal"
        description="Parámetro normativo inmutable para el motor de liquidación de nóminas."
        icon={<Sliders className="w-5 h-5" />}
        maxWidth="md"
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-border/40">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {PARAMETER_TYPE_LABELS[parameter.parameterType] || parameter.parameterType}
              </h3>
              <p className="text-xl font-bold font-mono tabular-nums text-primary mt-1">
                {formatPayrollParameterValue(parameter.parameterType, parameter.value, parameter.currency)}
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
              label="Moneda / Unidad"
              value={parameter.currency}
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
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cerrar
            </Button>
          </div>
        </div>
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
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                onValueChange={field.onChange}
                value={field.value}
                disabled={isPending}
              >
                <SelectTrigger id="parameterType" className="w-full">
                  <SelectValue placeholder="Seleccione el parámetro" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SMLV">Salario Mínimo Legal Vigente (SMLV)</SelectItem>
                  <SelectItem value="TASA_IPS_OBRERO">Tasa Aporte IPS Obrero (9%)</SelectItem>
                  <SelectItem value="TASA_IPS_PATRONAL">Tasa Aporte IPS Patronal (16.5%)</SelectItem>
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

        {/* Valor Numérico con separador de miles */}
        <div className="space-y-1.5">
          <Label htmlFor="value" className="text-sm font-medium">
            {isIpsRate ? "Porcentaje de Aporte (%)" : "Valor / Importe"}{" "}
            <span className="text-destructive">*</span>
          </Label>
          <Controller
            name="value"
            control={control}
            render={({ field }) => (
              <Input
                id="value"
                type="text"
                inputMode={isIpsRate ? "decimal" : "numeric"}
                placeholder={isIpsRate ? "Ej: 9 o 16.5" : "Ej: 2.798.309"}
                disabled={isPending}
                className={errors.value ? "border-destructive font-mono" : "font-mono"}
                value={
                  typeof field.value === "number" && !isNaN(field.value)
                    ? isIpsRate
                      ? String(field.value)
                      : formatNumberWithDots(field.value)
                    : ""
                }
                onChange={(e) => {
                  if (isIpsRate) {
                    const raw = e.target.value.replace(/[^0-9.]/g, "");
                    field.onChange(raw === "" ? "" : Number(raw));
                  } else {
                    const clean = e.target.value.replace(/\D/g, "");
                    field.onChange(clean === "" ? "" : Number(clean));
                  }
                }}
              />
            )}
          />
          {errors.value && (
            <p className="text-xs text-destructive">{errors.value.message}</p>
          )}
        </div>

        {/* Moneda */}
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
