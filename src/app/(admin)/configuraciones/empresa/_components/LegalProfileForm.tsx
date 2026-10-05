"use client";

import React, { useTransition } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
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
import {
  CreateLegalProfileSchema,
  type CreateLegalProfileFormData,
  type LegalProfile,
} from "../_types";
import { saveLegalProfile } from "../_actions";
import { Loader2, Save, Building2 } from "lucide-react";

interface LegalProfileFormProps {
  initialProfile: LegalProfile | null;
}

export const LegalProfileForm: React.FC<LegalProfileFormProps> = ({
  initialProfile,
}) => {
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(initialProfile);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateLegalProfileFormData>({
    resolver: zodResolver(CreateLegalProfileSchema),
    defaultValues: {
      companyType: initialProfile?.companyType || "JURIDICA",
      legalName: initialProfile?.legalName || "",
      tradeName: initialProfile?.tradeName || "",
      taxId: initialProfile?.taxId || "",
      country: initialProfile?.country || "PY",
      cadastralAccount: initialProfile?.cadastralAccount || "",
      propertyNumber: initialProfile?.propertyNumber || "",
    },
  });

  const onSubmit = (data: CreateLegalProfileFormData) => {
    startTransition(async () => {
      const result = await saveLegalProfile(data, isEditing);
      if (result.success) {
        toast.success(
          isEditing
            ? "Perfil legal actualizado exitosamente"
            : "Perfil legal registrado exitosamente",
        );
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <Card className="border border-border/80 shadow-xs">
      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-md bg-primary/10 text-primary">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <CardTitle className="text-lg font-semibold">
              Ficha Fiscal y Perfil Legal
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {isEditing
                ? "Actualiza la razón social, RUC y datos catastrales de la organización."
                : "Completa la identidad legal de tu empresa para habilitar los cálculos fiscales."}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

            {/* RUC con validador DV paraguayo inline */}
            <Controller
              name="taxId"
              control={control}
              render={({ field }) => (
                <RucInput
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isPending}
                  error={errors.taxId?.message}
                />
              )}
            />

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

          <div className="flex justify-end pt-4 border-t border-border/40">
            <Button type="submit" disabled={isPending} className="gap-2 min-w-36">
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isEditing ? "Actualizar Perfil" : "Guardar Perfil"}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
