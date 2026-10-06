"use client";

import React, { useState } from "react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { Textarea } from "@/components/ui/textarea";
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
} from "./shared";
import { DocumentExpiryBadge } from "./DocumentExpiryBadge";
import { DocumentAttachment } from "./DocumentAttachment";
import { LegalDocumentFileField } from "./LegalDocumentFileField";
import { useLegalDocumentForm } from "../_hooks/use-legal-document-form";
import { DOCUMENT_TYPE_LABELS } from "../_lib/document-formatters";
import type { LegalDocument } from "../_types";
import { formatDate } from "@/lib/utils";
import { Loader2, Save, FileText, Edit2 } from "lucide-react";

export interface LegalDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: LegalDocument | null;
  mode?: "view" | "edit" | "create";
  onModeChange?: (mode: "view" | "edit" | "create") => void;
  onSuccess?: () => void;
}

export const LegalDocumentDialog: React.FC<LegalDocumentDialogProps> = ({
  open,
  onOpenChange,
  document,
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
    errors,
    isPending,
    isForm101,
    selectedFile,
    removeExistingFile,
    fileError,
    setFile,
    clearFile,
    toggleRemoveExisting,
    onSubmit,
  } = useLegalDocumentForm({
    open,
    onOpenChange,
    document: activeMode === "create" ? null : document,
    onSuccess: () => {
      onSuccess?.();
      onOpenChange(false);
    },
  });

  const dialogTitle =
    activeMode === "view"
      ? "Expediente del Documento Legal"
      : activeMode === "edit"
      ? "Editar Documento Legal"
      : "Registrar Documento Legal";

  const dialogDescription =
    activeMode === "view"
      ? "Consulta los datos de vigencia e identificación tributaria del comprobante."
      : "Documentación fiscal y tributaria de respaldo de la empresa.";

  return (
    <EntityDialog
      open={open}
      onOpenChange={onOpenChange}
      title={dialogTitle}
      description={dialogDescription}
      icon={<FileText className="w-5 h-5" />}
      maxWidth="lg"
    >
      {activeMode === "view" && document ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-border/40">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                {DOCUMENT_TYPE_LABELS[document.documentType] || document.documentType}
              </h3>
              {document.referenceNumber && (
                <p className="text-xs font-mono text-muted-foreground mt-0.5">
                  Ref: {document.referenceNumber}
                </p>
              )}
            </div>
            <DocumentExpiryBadge document={document} />
          </div>

          <PropertyList columns={2}>
            <PropertyItem
              label="Tipo de Documento"
              value={DOCUMENT_TYPE_LABELS[document.documentType] || document.documentType}
            />
            <PropertyItem
              label="N° de Referencia"
              value={document.referenceNumber}
              mono
              copyable={Boolean(document.referenceNumber)}
            />
            <PropertyItem
              label="Fecha de Emisión"
              value={document.issueDate ? formatDate(document.issueDate) : "No especificada"}
              mono
            />
            <PropertyItem
              label="Fecha de Vencimiento"
              value={
                document.isExpiryLocked
                  ? "Sin vencimiento"
                  : document.expiryDate
                  ? formatDate(document.expiryDate)
                  : "No definida"
              }
              mono
            />
            {document.fileUrl ? (
              <div className="col-span-2 pt-1">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                  Archivo de Respaldo
                </span>
                <DocumentAttachment
                  fileUrl={document.fileUrl}
                  fileName={document.fileName}
                  fileSizeBytes={document.fileSizeBytes}
                  mimeType={document.mimeType}
                  showThumbnail={true}
                />
              </div>
            ) : (
              <PropertyItem
                label="Archivo de Respaldo"
                value="Sin archivo adjunto"
                className="col-span-2"
              />
            )}
            {document.notes && (
              <PropertyItem
                label="Observaciones"
                value={document.notes}
                className="col-span-2"
              />
            )}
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
              <span>Editar Documento</span>
            </Button>
          </div>
        </div>
      ) : (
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
                  disabled={isPending || activeMode === "edit"}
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
              className="font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Fecha de Emisión */}
            <div className="space-y-1.5">
              <Label htmlFor="issueDate" className="text-sm font-medium">
                Fecha de Emisión {isForm101 && <span className="text-destructive">*</span>}
              </Label>
              <Controller
                name="issueDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    id="issueDate"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isPending}
                    placeholder="Seleccionar emisión"
                  />
                )}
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
              <Controller
                name="expiryDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    id="expiryDate"
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isPending}
                    placeholder="Seleccionar vencimiento"
                  />
                )}
              />
              {errors.expiryDate && (
                <p className="text-xs text-destructive">{errors.expiryDate.message}</p>
              )}
            </div>
          </div>

          {/* Archivo de Respaldo */}
          <LegalDocumentFileField
            selectedFile={selectedFile}
            existingFileUrl={document?.fileUrl}
            existingFileName={document?.fileName}
            existingFileSize={document?.fileSizeBytes}
            existingMimeType={document?.mimeType}
            removeExistingFile={removeExistingFile}
            fileError={fileError}
            disabled={isPending}
            onSetFile={setFile}
            onClearFile={clearFile}
            onToggleRemoveExisting={toggleRemoveExisting}
          />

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
                  <span>{activeMode === "edit" ? "Guardar Cambios" : "Registrar Documento"}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </EntityDialog>
  );
};
