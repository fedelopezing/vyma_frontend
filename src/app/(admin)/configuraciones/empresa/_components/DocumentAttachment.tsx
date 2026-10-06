"use client";

import Image from "next/image";
import { FileText, Image as ImageIcon, File, ExternalLink } from "lucide-react";
import { formatFileSize, isImageMime, getFileKindLabel } from "../_lib/file-format";
import { cn } from "@/lib/utils";

export interface DocumentAttachmentProps {
  fileUrl?: string | null;
  fileName?: string | null;
  fileSizeBytes?: number | null;
  mimeType?: string | null;
  showThumbnail?: boolean;
  className?: string;
}

/**
 * Componente hoja para visualizar y acceder a un archivo adjunto.
 * Respeta la Constitución: enlaces seguros con rel="noopener noreferrer"
 * y Next/Image para optimización de imágenes (sin <img> nativo).
 */
export function DocumentAttachment({
  fileUrl,
  fileName,
  fileSizeBytes,
  mimeType,
  showThumbnail = false,
  className,
}: DocumentAttachmentProps) {
  if (!fileUrl) {
    return <span className="text-muted-foreground text-sm">—</span>;
  }

  const isImg = isImageMime(mimeType);
  const kindLabel = getFileKindLabel(mimeType);
  const sizeLabel = formatFileSize(fileSizeBytes);
  const displayName = fileName || `Documento.${kindLabel.toLowerCase()}`;

  return (
    <a
      href={fileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg border border-border bg-card/60 px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-accent/50 hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
        className,
      )}
      title={`Abrir ${displayName} en una nueva pestaña`}
    >
      {showThumbnail && isImg ? (
        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded border border-border/80 bg-muted">
          <Image
            src={fileUrl}
            alt={displayName}
            fill
            sizes="32px"
            className="object-cover"
          />
        </div>
      ) : isImg ? (
        <ImageIcon className="h-4 w-4 shrink-0 text-blue-500" aria-hidden="true" />
      ) : kindLabel === "PDF" ? (
        <FileText className="h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />
      ) : (
        <File className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      )}

      <div className="flex flex-col min-w-0 text-left">
        <span className="truncate font-medium max-w-40 sm:max-w-56">
          {displayName}
        </span>
        <span className="text-[10px] text-muted-foreground">
          {kindLabel} • {sizeLabel}
        </span>
      </div>

      <ExternalLink
        className="h-3 w-3 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        aria-hidden="true"
      />
    </a>
  );
}
