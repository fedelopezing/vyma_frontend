"use client";

import React, { useTransition } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CreatePayrollParameterSchema,
  type CreatePayrollParameterFormData,
} from "../_types";
import { createPayrollParameter } from "../_actions";
import { Loader2, Plus, Sparkles } from "lucide-react";

interface PayrollParameterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const PayrollParameterDialog: React.FC<PayrollParameterDialogProps> = ({
  open,
  onOpenChange,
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
      value: 0,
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
        toast.error(res.error);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-md bg-primary/10 text-primary">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <DialogTitle className="text-lg">Nueva Vigencia de Parámetro</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Los parámetros son inmutables. Al registrar un nuevo valor con fecha futura o actual, el motor de nómina aplicará la vigencia automáticamente.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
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
                    <SelectValue placeholder="Seleccione parámetro" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SMLV">Salario Mínimo Legal Vigente (SMLV)</SelectItem>
                    <SelectItem value="TASA_IPS_OBRERO">Tasa Aporte IPS Obrero (%)</SelectItem>
                    <SelectItem value="TASA_IPS_PATRONAL">Tasa Aporte IPS Patronal (%)</SelectItem>
                    <SelectItem value="LIMITE_HORAS_DIURNA">Límite Horas Jornada Diurna</SelectItem>
                    <SelectItem value="LIMITE_HORAS_NOCTURNA">Límite Horas Jornada Nocturna</SelectItem>
                    <SelectItem value="LIMITE_HORAS_MIXTA">Límite Horas Jornada Mixta</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.parameterType && (
              <p className="text-xs text-destructive">{errors.parameterType.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Valor */}
            <div className="space-y-1.5">
              <Label htmlFor="value" className="text-sm font-medium">
                {isIpsRate ? "Porcentaje (%)" : "Valor"} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="value"
                type="number"
                step={isIpsRate ? "0.01" : "1"}
                {...register("value")}
                disabled={isPending}
                placeholder={isIpsRate ? "Ej: 9.5" : "Ej: 3044000"}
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
                disabled={isPending || isIpsRate}
                placeholder="PYG"
              />
            </div>
          </div>

          {/* Fecha de Vigencia */}
          <div className="space-y-1.5">
            <Label htmlFor="effectiveDate" className="text-sm font-medium">
              Fecha de Inicio de Vigencia <span className="text-destructive">*</span>
            </Label>
            <Input
              id="effectiveDate"
              type="date"
              {...register("effectiveDate")}
              disabled={isPending}
            />
            {errors.effectiveDate && (
              <p className="text-xs text-destructive">{errors.effectiveDate.message}</p>
            )}
          </div>

          {/* Descripción / Justificación */}
          <div className="space-y-1.5">
            <Label htmlFor="description" className="text-sm font-medium">
              Decreto / Justificación Legal
            </Label>
            <Input
              id="description"
              {...register("description")}
              disabled={isPending}
              placeholder="Ej: Decreto del Poder Ejecutivo N° 1234/2026"
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <DialogFooter className="pt-4 border-t border-border/40 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending} className="gap-2">
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Registrando...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Crear Vigencia</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
