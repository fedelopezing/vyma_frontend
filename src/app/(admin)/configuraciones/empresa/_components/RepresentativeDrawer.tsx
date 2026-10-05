"use client";

import React from "react";
import { Controller } from "react-hook-form";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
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
import { useRepresentativeForm } from "../_hooks/use-representative-form";
import type { LegalRepresentative } from "@/@core";
import { Loader2, Save } from "lucide-react";

interface RepresentativeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  representative: LegalRepresentative | null;
  onSuccess?: () => void;
}

export const RepresentativeDrawer: React.FC<RepresentativeDrawerProps> = ({
  open,
  onOpenChange,
  representative,
  onSuccess,
}) => {
  const {
    register,
    control,
    onSubmit,
    isPending,
    isEditing,
    formState: { errors },
  } = useRepresentativeForm({
    representative,
    open,
    onOpenChange,
    onSuccess,
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-lg w-full flex flex-col p-6 overflow-y-auto">
        <SheetHeader className="pb-4 border-b border-border/40">
          <SheetTitle className="text-lg font-semibold">
            {isEditing ? "Editar Representante Legal" : "Nuevo Representante Legal"}
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Complete la ficha del apoderado o firmante legal de la empresa ante organismos oficiales.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={onSubmit} className="space-y-4 py-4 flex-1">
          {/* Tipo de Persona */}
          <div className="space-y-1.5">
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

          <div className="grid grid-cols-2 gap-3">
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
                      <SelectValue placeholder="Tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CI">C.I. Civil</SelectItem>
                      <SelectItem value="PASAPORTE">Pasaporte</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* Número de Documento */}
            <div className="space-y-1.5">
              <Label htmlFor="documentNumber" className="text-sm font-medium">
                N° Documento <span className="text-destructive">*</span>
              </Label>
              <Input
                id="documentNumber"
                {...register("documentNumber")}
                disabled={isPending}
                placeholder="Ej: 3450912"
              />
              {errors.documentNumber && (
                <p className="text-xs text-destructive">{errors.documentNumber.message}</p>
              )}
            </div>
          </div>

          {/* Nombres y Apellidos */}
          <div className="space-y-1.5">
            <Label htmlFor="firstNames" className="text-sm font-medium">
              Nombres <span className="text-destructive">*</span>
            </Label>
            <Input
              id="firstNames"
              {...register("firstNames")}
              disabled={isPending}
              placeholder="Ej: Carlos Alberto"
            />
            {errors.firstNames && (
              <p className="text-xs text-destructive">{errors.firstNames.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lastNames" className="text-sm font-medium">
              Apellidos <span className="text-destructive">*</span>
            </Label>
            <Input
              id="lastNames"
              {...register("lastNames")}
              disabled={isPending}
              placeholder="Ej: Benítez González"
            />
            {errors.lastNames && (
              <p className="text-xs text-destructive">{errors.lastNames.message}</p>
            )}
          </div>

          {/* Contacto */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-medium">
                Correo Electrónico
              </Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                disabled={isPending}
                placeholder="apoderado@empresa.com"
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-sm font-medium">
                Teléfono
              </Label>
              <Input
                id="phone"
                {...register("phone")}
                disabled={isPending}
                placeholder="0981 123456"
              />
            </div>
          </div>

          {/* Vigencia de Poder */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border/40">
            <div className="space-y-1.5">
              <Label htmlFor="powerStartDate" className="text-sm font-medium">
                Inicio Poder <span className="text-destructive">*</span>
              </Label>
              <Input
                id="powerStartDate"
                type="date"
                {...register("powerStartDate")}
                disabled={isPending}
              />
              {errors.powerStartDate && (
                <p className="text-xs text-destructive">{errors.powerStartDate.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="powerEndDate" className="text-sm font-medium">
                Fin Poder (opcional)
              </Label>
              <Input
                id="powerEndDate"
                type="date"
                {...register("powerEndDate")}
                disabled={isPending}
              />
              {errors.powerEndDate && (
                <p className="text-xs text-destructive">{errors.powerEndDate.message}</p>
              )}
            </div>
          </div>

          <SheetFooter className="pt-6 border-t border-border/40 flex justify-end gap-2">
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
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isEditing ? "Guardar Cambios" : "Crear Representante"}</span>
                </>
              )}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
};
