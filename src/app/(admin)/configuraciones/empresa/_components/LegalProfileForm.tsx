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
import { RucInput } from "./RucInput";
import { type LegalProfile } from "../_types";
import { useLegalProfileForm } from "../_hooks/use-legal-profile-form";
import { Loader2, Save } from "lucide-react";

interface LegalProfileFormProps {
  initialProfile: LegalProfile | null;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const LegalProfileForm: React.FC<LegalProfileFormProps> = ({
  initialProfile,
  onSuccess,
  onCancel,
}) => {
  const { form, isPending, isEditing, isLookingUp, onSubmit } = useLegalProfileForm({
    initialProfile,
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
        {/* RUC con validador DV paraguayo inline y lookup tributario */}
        <div className="space-y-1.5 md:col-span-2">
          <Controller
            name="taxId"
            control={control}
            render={({ field }) => (
              <RucInput
                value={field.value}
                onChange={field.onChange}
                disabled={isPending}
                isLoading={isLookingUp}
                error={errors.taxId?.message}
              />
            )}
          />
        </div>

        {/* Tipo de Empresa */}
        <div className="space-y-1.5">
          <Label htmlFor="companyType" className="text-sm font-medium">
            Tipo de Empresa <span className="text-destructive">*</span>
          </Label>
          <Controller
            name="companyType"
            control={control}
            render={({ field }) => (
              <Select
                onValueChange={field.onChange}
                value={field.value}
                disabled={isPending}
              >
                <SelectTrigger id="companyType" className="w-full">
                  <SelectValue placeholder="Seleccione el tipo de personería" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="JURIDICA">Persona Jurídica (S.A., S.R.L., etc.)</SelectItem>
                  <SelectItem value="FISICA">Persona Física (Unipersonal / E.I.R.L.)</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {errors.companyType && (
            <p className="text-xs text-destructive">{errors.companyType.message}</p>
          )}
        </div>

        {/* Razón Social */}
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="legalName" className="text-sm font-medium">
            Razón Social <span className="text-destructive">*</span>
          </Label>
          <Input
            id="legalName"
            {...register("legalName")}
            disabled={isPending}
            placeholder="Ej: Vyma Technologies S.A."
            className={errors.legalName ? "border-destructive" : ""}
          />
          {errors.legalName && (
            <p className="text-xs text-destructive">{errors.legalName.message}</p>
          )}
        </div>

        {/* Nombre de Fantasía */}
        <div className="space-y-1.5">
          <Label htmlFor="tradeName" className="text-sm font-medium">
            Nombre de Fantasía (Comercial)
          </Label>
          <Input
            id="tradeName"
            {...register("tradeName")}
            disabled={isPending}
            placeholder="Ej: Vyma Software"
          />
          {errors.tradeName && (
            <p className="text-xs text-destructive">{errors.tradeName.message}</p>
          )}
        </div>

        {/* Código de País */}
        <div className="space-y-1.5">
          <Label htmlFor="country" className="text-sm font-medium">
            País (Código ISO)
          </Label>
          <Input
            id="country"
            {...register("country")}
            disabled={isPending}
            placeholder="PY"
            maxLength={3}
          />
          {errors.country && (
            <p className="text-xs text-destructive">{errors.country.message}</p>
          )}
        </div>

        {/* Cuenta Catastral */}
        <div className="space-y-1.5">
          <Label htmlFor="cadastralAccount" className="text-sm font-medium">
            Cuenta Corriente Catastral
          </Label>
          <Input
            id="cadastralAccount"
            {...register("cadastralAccount")}
            disabled={isPending}
            placeholder="Ej: 14-0520-12"
          />
        </div>

        {/* Nro de Padrón */}
        <div className="space-y-1.5">
          <Label htmlFor="propertyNumber" className="text-sm font-medium">
            N° de Padrón o Finca
          </Label>
          <Input
            id="propertyNumber"
            {...register("propertyNumber")}
            disabled={isPending}
            placeholder="Ej: 15420"
          />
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
              <span>{isEditing ? "Guardar Cambios" : "Guardar Perfil"}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
};
