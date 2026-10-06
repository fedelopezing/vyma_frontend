"use client";

import React from "react";
import { Controller } from "react-hook-form";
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
import { type EmployerRegistration } from "../_types";
import { useEmployerRegistrationForm } from "../_hooks/use-employer-registration-form";
import { Loader2, Save } from "lucide-react";

interface EmployerRegistrationFormProps {
  initialRegistration: EmployerRegistration | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const EmployerRegistrationForm: React.FC<EmployerRegistrationFormProps> = ({
  initialRegistration,
  onSuccess,
  onCancel,
}) => {
  const { form, isPending, isEditing, onSubmit } = useEmployerRegistrationForm({
    initialRegistration,
    onSuccess,
  });

  const {
    register,
    control,
    formState: { errors },
  } = form;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Nro Patronal IPS */}
        <div className="space-y-1.5">
          <Label htmlFor="ipsEmployerNumber" className="text-sm font-medium">
            N° Patronal IPS
          </Label>
          <Input
            id="ipsEmployerNumber"
            {...register("ipsEmployerNumber")}
            disabled={isPending}
            placeholder="Ej: 001-0520-2024"
            className="font-mono"
          />
          {errors.ipsEmployerNumber && (
            <p className="text-xs text-destructive">{errors.ipsEmployerNumber.message}</p>
          )}
        </div>

        {/* Nro REOP MTESS */}
        <div className="space-y-1.5">
          <Label htmlFor="mtessReopNumber" className="text-sm font-medium">
            N° REOP (MTESS)
          </Label>
          <Input
            id="mtessReopNumber"
            {...register("mtessReopNumber")}
            disabled={isPending}
            placeholder="Ej: REOP-98421"
            className="font-mono"
          />
          {errors.mtessReopNumber && (
            <p className="text-xs text-destructive">{errors.mtessReopNumber.message}</p>
          )}
        </div>

        {/* Categoría de Riesgo IPS */}
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="riskCategory" className="text-sm font-medium">
            Categoría de Riesgo IPS
          </Label>
          <Controller
            name="riskCategory"
            control={control}
            render={({ field }) => (
              <Select
                onValueChange={field.onChange}
                value={field.value || ""}
                disabled={isPending}
              >
                <SelectTrigger id="riskCategory" className="w-full">
                  <SelectValue placeholder="Seleccione categoría de riesgo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MINIMO">Mínimo (Oficina / Servicios administrativos)</SelectItem>
                  <SelectItem value="BAJO">Bajo</SelectItem>
                  <SelectItem value="MEDIO">Medio (Comercio / Logística liviana)</SelectItem>
                  <SelectItem value="ALTO">Alto</SelectItem>
                  <SelectItem value="MUY_ALTO">Muy Alto (Construcción / Industria pesada)</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.riskCategory && (
            <p className="text-xs text-destructive">{errors.riskCategory.message}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isPending} className="gap-2 min-w-32">
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Guardando...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>{isEditing ? "Guardar Cambios" : "Guardar Registro"}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
};
