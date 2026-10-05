"use client";

import React from "react";
import { Controller } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLegalDocumentForm } from "../_hooks/use-legal-document-form";
import type { LegalDocument } from "../_types";
import { Loader2, Save, FileText } from "lucide-react";

interface LegalDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: LegalDocument | null;
  onSuccess?: () => void;
}

export const LegalDocumentDialog: React.FC<LegalDocumentDialogProps> = ({
  open,
  onOpenChange,
  document,
  onSuccess,
}) => {
  const {
    register,
    control,
    errors,
    isPending,
    isEditing,
    isForm101,
    onSubmit,
  } = useLegalDocumentForm({
    open,
    onOpenChange,
    document,
    onSuccess,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-md bg-primary/10 text-primary">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg">
                {isEditing ? "Editar Documento Legal" : "Registrar Documento Legal"}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Documentación fiscal y tributaria de respaldo de la empresa.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4 py-2">
          {/* Tipo de Documento */}
          <div className="space-y-1.5">
            <Label htmlFor="documentType" className="text-sm font-medium">
              Tipo de Documento <span className="text-destructive">*</span>
            </Label>
            <Controller
              name="documentType"
              control={control}
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isPending || isEditing}
                >
                  <SelectTrigger id="documentType" className="w-full">
                    <SelectValue placeholder="Seleccione tipo de documento" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CEDULA_TRIBUTARIA">Cédula Tributaria (SET/DNIT)</SelectItem>
                    <SelectItem value="CONSTANCIA_SET">Constancia de RUC (SET/DNIT)</SelectItem>
                    <SelectItem value="DECLARACION_RENTA_101">Declaración Jurada Renta (Formulario 101)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.documentType && (
              <p className="text-xs text-destructive">{errors.documentType.message}</p>
            )}
          </div>

          {/* Número de Referencia */}
          <div className="space-y-1.5">
            <Label htmlFor="referenceNumber" className="text-sm font-medium">
              N° de Referencia / Formulario
            </Label>
            <Input
              id="referenceNumber"
              {...register("referenceNumber")}
              disabled={isPending}
              placeholder="Ej: CT-2026-94812"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Fecha de Emisión */}
            <div className="space-y-1.5">
              <Label htmlFor="issueDate" className="text-sm font-medium">
                Fecha de Emisión {isForm101 && <span className="text-destructive">*</span>}
              </Label>
              <Input
                id="issueDate"
                type="date"
                {...register("issueDate")}
                disabled={isPending}
              />
              {errors.issueDate && (
                <p className="text-xs text-destructive">{errors.issueDate.message}</p>
              )}
            </div>

            {/* Fecha de Vencimiento */}
            <div className="space-y-1.5">
              <Label htmlFor="expiryDate" className="text-sm font-medium">
                Fecha de Vencimiento
              </Label>
              <Input
                id="expiryDate"
                type="date"
                {...register("expiryDate")}
                disabled={isPending || document?.isExpiryLocked}
              />
              {errors.expiryDate && (
                <p className="text-xs text-destructive">{errors.expiryDate.message}</p>
              )}
            </div>
          </div>

          {/* Notas */}
          <div className="space-y-1.5">
            <Label htmlFor="notes" className="text-sm font-medium">
              Observaciones adicionales
            </Label>
            <Textarea
              id="notes"
              {...register("notes")}
              disabled={isPending}
              placeholder="Anotaciones notariales o de timbrado..."
              rows={3}
            />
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
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isEditing ? "Actualizar Documento" : "Registrar Documento"}</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
