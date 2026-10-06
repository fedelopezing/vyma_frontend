"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  SectionCard,
  EntityEmptyState,
  RowActionsMenu,
  ConfirmDeleteDialog,
} from "./shared";
import { LegalDocumentDialog } from "./LegalDocumentDialog";
import { DocumentExpiryBadge } from "./DocumentExpiryBadge";
import { DocumentAttachment } from "./DocumentAttachment";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useDeleteAction } from "../_hooks/use-delete-action";
import { getLegalDocuments, deleteLegalDocument } from "../_actions";
import { DOCUMENT_TYPE_LABELS } from "../_lib/document-formatters";
import type { LegalDocument } from "@/@core";
import { formatDate } from "@/lib/utils";
import { Plus, FileText, ExternalLink } from "lucide-react";

interface LegalDocumentsTableProps {
  initialDocuments: LegalDocument[];
}

export const LegalDocumentsTable: React.FC<LegalDocumentsTableProps> = ({
  initialDocuments,
}) => {
  const [documents, setDocuments] = useState<LegalDocument[]>(initialDocuments);
  const [prevInitialDocs, setPrevInitialDocs] = useState(initialDocuments);

  if (initialDocuments !== prevInitialDocs) {
    setPrevInitialDocs(initialDocuments);
    setDocuments(initialDocuments);
  }

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<LegalDocument | null>(null);
  const [dialogMode, setDialogMode] = useState<"view" | "edit" | "create">("create");

  const router = useRouter();

  const handleModalSuccess = async () => {
    router.refresh();
    const res = await getLegalDocuments();
    if (res.success && res.data) {
      setDocuments(res.data);
    }
  };

  const {
    isDialogOpen: isDeleteDialogOpen,
    isPending: isDeleting,
    requestDelete,
    cancelDelete,
    confirmDelete,
  } = useDeleteAction({
    action: deleteLegalDocument,
    successMessage: "Documento legal eliminado correctamente",
    onDeleted: (deletedId) => {
      setDocuments((prev) => prev.filter((d) => d.id !== deletedId));
      router.refresh();
    },
  });

  const handleOpenCreate = () => {
    setSelectedDoc(null);
    setDialogMode("create");
    setDialogOpen(true);
  };

  const handleOpenView = (doc: LegalDocument) => {
    setSelectedDoc(doc);
    setDialogMode("view");
    setDialogOpen(true);
  };

  const handleOpenEdit = (doc: LegalDocument) => {
    setSelectedDoc(doc);
    setDialogMode("edit");
    setDialogOpen(true);
  };

  return (
    <>
      <SectionCard
        icon={<FileText className="w-5 h-5" />}
        title="Documentación Legal y Tributaria"
        description="Comprobantes oficiales de timbrado, constancia tributaria y declaraciones juradas con control de vencimiento."
        padded={false}
        action={
          <Button onClick={handleOpenCreate} className="gap-2">
            <Plus className="w-4 h-4" />
            <span>Registrar Documento</span>
          </Button>
        }
      >
        {documents.length === 0 ? (
          <EntityEmptyState
            icon={<FileText className="w-6 h-6" />}
            title="Sin documentos registrados"
            description="No hay comprobantes tributarios o legales cargados para esta empresa. Suba o registre el primer documento oficial."
            action={
              <Button onClick={handleOpenCreate} variant="outline" size="sm" className="gap-2">
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Documento</span>
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-b border-border/40">
                  <TableHead className="font-semibold">Tipo de Documento</TableHead>
                  <TableHead className="font-semibold">N° Referencia</TableHead>
                  <TableHead className="font-semibold">Emisión</TableHead>
                  <TableHead className="font-semibold">Vencimiento</TableHead>
                  <TableHead className="font-semibold">Estado</TableHead>
                  <TableHead className="font-semibold">Adjunto</TableHead>
                  <TableHead className="font-semibold">Observaciones</TableHead>
                  <TableHead className="text-right font-semibold">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc) => (
                  <TableRow
                    key={doc.id}
                    onClick={() => handleOpenView(doc)}
                    className="cursor-pointer hover:bg-muted/30 transition-colors border-b border-border/40"
                  >
                    <TableCell className="font-medium text-sm text-foreground">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span>{DOCUMENT_TYPE_LABELS[doc.documentType] || doc.documentType}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {doc.referenceNumber ? (
                        <span className="text-xs font-mono bg-muted/50 px-2 py-0.5 rounded border border-border/40">
                          {doc.referenceNumber}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs font-mono tabular-nums text-muted-foreground">
                      {doc.issueDate ? formatDate(doc.issueDate) : "—"}
                    </TableCell>
                    <TableCell className="text-xs font-mono tabular-nums">
                      {doc.isExpiryLocked
                        ? "Sin vencimiento"
                        : doc.expiryDate
                        ? formatDate(doc.expiryDate)
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <DocumentExpiryBadge document={doc} />
                    </TableCell>
                    <TableCell onClick={(e) => doc.fileUrl && e.stopPropagation()}>
                      {doc.fileUrl ? (
                        <DocumentAttachment
                          fileUrl={doc.fileUrl}
                          fileName={doc.fileName}
                          fileSizeBytes={doc.fileSizeBytes}
                          mimeType={doc.mimeType}
                          className="max-w-48"
                        />
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                      {doc.notes || "—"}
                    </TableCell>
                    <TableCell
                      className="text-right"
                      onClick={(e) => e.stopPropagation()}
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      <RowActionsMenu
                        onView={() => handleOpenView(doc)}
                        onEdit={() => handleOpenEdit(doc)}
                        onDelete={() => requestDelete(doc.id)}
                        extraActions={
                          doc.fileUrl ? (
                            <DropdownMenuItem
                              onSelect={() =>
                                window.open(
                                  doc.fileUrl!,
                                  "_blank",
                                  "noopener,noreferrer",
                                )
                              }
                              className="gap-2 cursor-pointer"
                            >
                              <ExternalLink className="h-4 w-4 text-muted-foreground" />
                              <span>Abrir archivo</span>
                            </DropdownMenuItem>
                          ) : undefined
                        }
                        ariaLabel={`Acciones para ${doc.documentType}`}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </SectionCard>

      {/* Modal para Crear / Editar / Ver */}
      <LegalDocumentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        document={selectedDoc}
        mode={dialogMode}
        onModeChange={setDialogMode}
        onSuccess={handleModalSuccess}
      />

      {/* Diálogo de Confirmación de Borrado */}
      <ConfirmDeleteDialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => !open && cancelDelete()}
        title="¿Eliminar documento legal?"
        description="Esta acción eliminará el comprobante o registro tributario de la empresa. No podrá deshacer esta operación."
        isPending={isDeleting}
        onConfirm={confirmDelete}
      />
    </>
  );
};
