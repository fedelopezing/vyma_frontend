"use client";

import { useTransition } from "react";
import { StaffDocument } from "@/@core";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileIcon, ExternalLink, Trash2, Loader2, FileText, FileCheck } from "lucide-react";
import { toast } from "react-toastify";
import { deleteStaffDocument } from "../_actions/upload-staff-document";
import { StaffDocumentUploadModal } from "./StaffDocumentUploadModal";
import { CATEGORY_LABELS } from "../_lib/constants";

interface Props {
  staffId: number;
  documents: StaffDocument[] | null;
}

export function StaffDocumentList({ staffId, documents }: Props) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = (docUrl: string, docTitle: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar el documento "${docTitle}"?`)) {
      return;
    }

    startTransition(async () => {
      const res = await deleteStaffDocument(staffId, docUrl);
      if (res.success) {
        toast.success("Documento eliminado del legajo");
      } else {
        toast.error(res.error ?? "Error al eliminar el documento");
      }
    });
  };

  const hasDocs = documents && documents.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Legajo Digital & Documentación
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Documentos escaneados, contratos y certificaciones del colaborador
          </p>
        </div>
        <StaffDocumentUploadModal staffId={staffId} />
      </div>

      {!hasDocs ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed rounded-xl bg-card/50 space-y-3">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
            <FileIcon className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <p className="font-medium text-sm">Sin documentos registrados</p>
            <p className="text-xs text-muted-foreground max-w-sm">
              No hay archivos adjuntos en el legajo digital. Haz clic en &quot;Subir Documento&quot;
              para agregar la cédula, contratos o certificaciones.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {documents.map((doc, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 border rounded-xl bg-card hover:border-primary/30 hover:shadow-xs transition-all duration-200"
            >
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <FileCheck className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm leading-none">{doc.title}</p>
                    <Badge
                      variant="secondary"
                      className="text-[10px] uppercase font-mono px-2 py-0.5"
                    >
                      {CATEGORY_LABELS[doc.category] ?? doc.category}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate max-w-xs font-mono">
                    {doc.url}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 text-xs font-medium"
                  asChild
                >
                  <a href={doc.url} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5" />
                    Ver
                  </a>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  title="Eliminar documento"
                  onClick={() => handleDelete(doc.url, doc.title)}
                  disabled={isPending}
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
