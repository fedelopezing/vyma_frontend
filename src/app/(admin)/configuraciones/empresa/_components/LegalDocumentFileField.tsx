"use client";

import React, { useRef } from "react";
import {
  UploadCloud,
  X,
  RefreshCw,
  FileText,
  Image as ImageIcon,
  Trash2,
  Undo,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DocumentAttachment } from "./DocumentAttachment";
import { formatFileSize, isImageMime } from "../_lib/file-format";
import { cn } from "@/lib/utils";

export interface LegalDocumentFileFieldProps {
  id?: string;
  selectedFile: File | null;
  existingFileUrl?: string | null;
  existingFileName?: string | null;
  existingFileSize?: number | null;
  existingMimeType?: string | null;
  removeExistingFile: boolean;
  fileError?: string | null;
  disabled?: boolean;
  onSetFile: (file: File | null) => void;
  onClearFile: () => void;
  onToggleRemoveExisting: () => void;
}

export function LegalDocumentFileField({
  id = "legal-document-file",
  selectedFile,
  existingFileUrl,
  existingFileName,
  existingFileSize,
  existingMimeType,
  removeExistingFile,
  fileError,
  disabled = false,
  onSetFile,
  onClearFile,
  onToggleRemoveExisting,
}: LegalDocumentFileFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onSetFile(files[0]);
    }
    // Permite re-seleccionar el mismo archivo si es necesario
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (disabled) return;
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      onSetFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const hasExistingFile = Boolean(existingFileUrl);

  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-sm font-medium">
        Archivo de respaldo{" "}
        <span className="text-muted-foreground text-xs font-normal">(opcional)</span>
      </Label>

      {/* Input de archivo oculto pero accesible */}
      <input
        ref={fileInputRef}
        id={id}
        type="file"
        accept="application/pdf,image/jpeg,image/png"
        className="sr-only"
        disabled={disabled}
        onChange={handleFileChange}
        aria-describedby={fileError ? `${id}-error` : `${id}-hint`}
      />

      {/* Caso 1: Archivo nuevo seleccionado */}
      {selectedFile && (
        <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            {isImageMime(selectedFile.type) ? (
              <ImageIcon className="h-4 w-4 shrink-0 text-blue-500" />
            ) : (
              <FileText className="h-4 w-4 shrink-0 text-rose-500" />
            )}
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">{selectedFile.name}</p>
              <p className="text-xs text-muted-foreground">
                Nuevo adjunto • {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
              className="h-8 gap-1 text-xs"
            >
              <RefreshCw className="h-3 w-3" />
              Reemplazar
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={disabled}
              onClick={onClearFile}
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              title="Quitar archivo seleccionado"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Caso 2: Sin archivo nuevo pero con archivo existente en edición */}
      {!selectedFile && hasExistingFile && !removeExistingFile && (
        <div className="flex flex-col gap-2 rounded-lg border border-border bg-card/60 p-3 sm:flex-row sm:items-center sm:justify-between">
          <DocumentAttachment
            fileUrl={existingFileUrl}
            fileName={existingFileName}
            fileSizeBytes={existingFileSize}
            mimeType={existingMimeType}
            className="border-0 bg-transparent p-0 hover:bg-transparent"
          />
          <div className="flex items-center gap-2 pt-1 sm:pt-0 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => fileInputRef.current?.click()}
              className="h-8 gap-1 text-xs"
            >
              <RefreshCw className="h-3 w-3" />
              Reemplazar
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={onToggleRemoveExisting}
              className="h-8 gap-1 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-3 w-3" />
              Quitar
            </Button>
          </div>
        </div>
      )}

      {/* Caso 3: Archivo existente marcado para eliminar */}
      {!selectedFile && hasExistingFile && removeExistingFile && (
        <div className="flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
          <span className="font-medium">
            El archivo adjunto se eliminará al guardar los cambios.
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={onToggleRemoveExisting}
            className="h-7 gap-1 text-xs text-destructive hover:bg-destructive/10"
          >
            <Undo className="h-3 w-3" />
            Deshacer
          </Button>
        </div>
      )}

      {/* Caso 4: Sin archivo seleccionado ni existente (o eliminado y listo para elegir) */}
      {!selectedFile && (!hasExistingFile || removeExistingFile) && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => !disabled && fileInputRef.current?.click()}
          className={cn(
            "flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/20 p-5 text-center transition-colors cursor-pointer hover:bg-accent/40 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            disabled && "cursor-not-allowed opacity-60",
            fileError && "border-destructive/60 bg-destructive/5",
          )}
        >
          <UploadCloud className="h-7 w-7 text-muted-foreground" aria-hidden="true" />
          <div className="text-xs">
            <span className="font-medium text-primary underline underline-offset-2">
              Haz clic para seleccionar
            </span>{" "}
            o arrastra un archivo aquí
          </div>
          <p id={`${id}-hint`} className="text-[11px] text-muted-foreground">
            PDF, JPG o PNG hasta 5 MB
          </p>
        </div>
      )}

      {/* Error de validación inline */}
      {fileError && (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {fileError}
        </p>
      )}
    </div>
  );
}
