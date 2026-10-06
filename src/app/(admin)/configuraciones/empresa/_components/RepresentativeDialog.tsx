"use client";

import React, { useState } from "react";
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
import {
  EntityDialog,
  PropertyList,
  PropertyItem,
  StatusBadge,
} from "./shared";
import { useRepresentativeForm } from "../_hooks/use-representative-form";
import type { LegalRepresentative } from "@/@core";
import { formatDate } from "@/lib/utils";
import { Users, Edit2, Loader2, Save } from "lucide-react";

export interface RepresentativeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  representative: LegalRepresentative | null;
  mode?: "view" | "edit" | "create";
  onModeChange?: (mode: "view" | "edit" | "create") => void;
  onSuccess?: () => void;
}

export const RepresentativeDialog: React.FC<RepresentativeDialogProps> = ({
  open,
  onOpenChange,
  representative,
  mode = "create",
  onModeChange,
  onSuccess,
}) => {
  const [internalMode, setInternalMode] = useState<"view" | "edit" | "create">("create");
  const activeMode = onModeChange ? mode : internalMode;
  const setMode = onModeChange || setInternalMode;

  const {
    register,
    control,
    onSubmit,
    isPending,
    formState: { errors },
  } = useRepresentativeForm({
    representative: activeMode === "create" ? null : representative,
    open,
    onOpenChange,
    onSuccess: () => {
      onSuccess?.();
      onOpenChange(false);
    },
  });

  const dialogTitle =
    activeMode === "view"
      ? "Expediente del Representante Legal"
      : activeMode === "edit"
      ? "Editar Representante Legal"
      : "Nuevo Representante Legal";

  const dialogDescription =
    activeMode === "view"
      ? "Consulta los datos de identidad y vigencia de facultades del apoderado."
      : "Complete la ficha del apoderado o firmante legal de la empresa ante organismos oficiales.";

  return (
    <EntityDialog
      open={open}
      onOpenChange={onOpenChange}
      title={dialogTitle}
      description={dialogDescription}
      icon={<Users className="w-5 h-5" />}
      maxWidth="xl"
    >
      {activeMode === "view" && representative ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-border/40">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {representative.firstNames} {representative.lastNames}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {representative.profession || "Apoderado / Representante"}
              </p>
            </div>
            <StatusBadge
              status={representative.isVigente ? "active" : "expired"}
              label={representative.isVigente ? "Poder Vigente" : "Poder Vencido"}
              showDot
            />
          </div>

          <PropertyList columns={2}>
            <PropertyItem
              label="Tipo de Personería"
              value={representative.personType === "FISICA" ? "Persona Física" : "Persona Jurídica"}
            />
            <PropertyItem
              label="Documento de Identidad"
              value={`${representative.documentType} ${representative.documentNumber}`}
              mono
              copyable
            />
            <PropertyItem
              label="Correo Electrónico"
              value={representative.email}
              copyable={Boolean(representative.email)}
            />
            <PropertyItem
              label="Teléfono de Contacto"
              value={representative.phone}
              copyable={Boolean(representative.phone)}
            />
            <PropertyItem
              label="Profesión / Ocupación"
              value={representative.profession}
            />
            <PropertyItem
              label="Inicio de Poder"
              value={formatDate(representative.powerStartDate)}
              mono
            />
            <PropertyItem
              label="Vencimiento de Poder"
              value={
                representative.powerEndDate
                  ? formatDate(representative.powerEndDate)
                  : "Facultad por tiempo indeterminado"
              }
              mono
            />
          </PropertyList>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cerrar
            </Button>
            <Button
              type="button"
              onClick={() => setMode("edit")}
              className="gap-2"
            >
              <Edit2 className="w-4 h-4" />
              <span>Editar Representante</span>
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Tipo de Persona */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="personType" className="text-sm font-medium">
                Tipo de Persona <span className="text-destructive">*</span>
              </Label>
              <Controller
                name="personType"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isPending}
                  >
                    <SelectTrigger id="personType" className="w-full">
                      <SelectValue placeholder="Seleccione personería" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FISICA">Persona Física</SelectItem>
                      <SelectItem value="JURIDICA">Persona Jurídica</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.personType && (
                <p className="text-xs text-destructive">{errors.personType.message}</p>
              )}
            </div>

            {/* Tipo de Documento */}
            <div className="space-y-1.5">
              <Label htmlFor="documentType" className="text-sm font-medium">
                Documento <span className="text-destructive">*</span>
              </Label>
              <Controller
                name="documentType"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isPending}
                  >
                    <SelectTrigger id="documentType" className="w-full">
                      <SelectValue placeholder="Tipo Doc." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CI">C.I. (Cédula)</SelectItem>
                      <SelectItem value="RUC">RUC</SelectItem>
                      <SelectItem value="PASAPORTE">Pasaporte</SelectItem>
                      <SelectItem value="DNI">DNI (Extranjero)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.documentType && (
                <p className="text-xs text-destructive">{errors.documentType.message}</p>
              )}
            </div>

            {/* Número de Documento */}
            <div className="space-y-1.5">
              <Label htmlFor="documentNumber" className="text-sm font-medium">
                N° de Identificación <span className="text-destructive">*</span>
              </Label>
              <Input
                id="documentNumber"
                {...register("documentNumber")}
                disabled={isPending}
                placeholder="Ej: 4123567"
                className={errors.documentNumber ? "border-destructive font-mono" : "font-mono"}
              />
              {errors.documentNumber && (
                <p className="text-xs text-destructive">{errors.documentNumber.message}</p>
              )}
            </div>

            {/* Nombres */}
            <div className="space-y-1.5">
              <Label htmlFor="firstNames" className="text-sm font-medium">
                Nombres <span className="text-destructive">*</span>
              </Label>
              <Input
                id="firstNames"
                {...register("firstNames")}
                disabled={isPending}
                placeholder="Ej: Carlos Alberto"
                className={errors.firstNames ? "border-destructive" : ""}
              />
              {errors.firstNames && (
                <p className="text-xs text-destructive">{errors.firstNames.message}</p>
              )}
            </div>

            {/* Apellidos */}
            <div className="space-y-1.5">
              <Label htmlFor="lastNames" className="text-sm font-medium">
                Apellidos <span className="text-destructive">*</span>
              </Label>
              <Input
                id="lastNames"
                {...register("lastNames")}
                disabled={isPending}
                placeholder="Ej: Benítez González"
                className={errors.lastNames ? "border-destructive" : ""}
              />
              {errors.lastNames && (
                <p className="text-xs text-destructive">{errors.lastNames.message}</p>
              )}
            </div>

            {/* Profesión / Ocupación */}
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="profession" className="text-sm font-medium">
                Profesión / Ocupación
              </Label>
              <Input
                id="profession"
                {...register("profession")}
                disabled={isPending}
                placeholder="Ej: Abogado / Contador / Administrador"
              />
            </div>

            {/* Correo Electrónico */}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">
                Correo Electrónico
              </Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                disabled={isPending}
                placeholder="carlos.benitez@empresa.com.py"
                className={errors.email ? "border-destructive" : ""}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            {/* Teléfono */}
            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-sm font-medium">
                Teléfono de Contacto
              </Label>
              <Input
                id="phone"
                {...register("phone")}
                disabled={isPending}
                placeholder="+595 981 123456"
              />
            </div>

            {/* Fecha Inicio Poder */}
            <div className="space-y-1.5">
              <Label htmlFor="powerStartDate" className="text-sm font-medium">
                Inicio del Poder <span className="text-destructive">*</span>
              </Label>
              <Controller
                name="powerStartDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    id="powerStartDate"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isPending}
                    placeholder="Inicio del poder"
                  />
                )}
              />
              {errors.powerStartDate && (
                <p className="text-xs text-destructive">{errors.powerStartDate.message}</p>
              )}
            </div>

            {/* Fecha Fin Poder */}
            <div className="space-y-1.5">
              <Label htmlFor="powerEndDate" className="text-sm font-medium">
                Fin del Poder (Opcional)
              </Label>
              <Controller
                name="powerEndDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    id="powerEndDate"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isPending}
                    placeholder="Fin del poder"
                  />
                )}
              />
              {errors.powerEndDate && (
                <p className="text-xs text-destructive">{errors.powerEndDate.message}</p>
              )}
            </div>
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
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{activeMode === "edit" ? "Guardar Cambios" : "Crear Representante"}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </EntityDialog>
  );
};
