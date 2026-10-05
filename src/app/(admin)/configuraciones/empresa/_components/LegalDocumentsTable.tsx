"use client";

import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { LegalDocumentDialog } from "./LegalDocumentDialog";
import { DocumentExpiryBadge } from "./DocumentExpiryBadge";
import { useLegalDocumentsTable } from "../_hooks/use-legal-documents-table";
import { DOCUMENT_TYPE_LABELS } from "../_lib/document-formatters";
import type { LegalDocument } from "@/@core";
import { formatDate } from "@/lib/utils";
import { Plus, FileText, Edit2, Trash2, Loader2 } from "lucide-react";

interface LegalDocumentsTableProps {
  initialDocuments: LegalDocument[];
}

export const LegalDocumentsTable: React.FC<LegalDocumentsTableProps> = ({
  initialDocuments,
}) => {
  const {
    documents,
    dialogOpen,
    setDialogOpen,
    selectedDoc,
    deleteTargetId,
    setDeleteTargetId,
    isDeleting,
    handleOpenCreate,
    handleOpenEdit,
    confirmDelete,
    handleSuccess,
  } = useLegalDocumentsTable({ initialDocuments });

  return (
    <>
      <Card className="border border-border/80 shadow-xs">
        <CardHeader className="border-b border-border/40 pb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-md bg-primary/10 text-primary">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-lg font-semibold">
                  Documentación Legal y Tributaria
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground">
                  Comprobantes oficiales de timbrado, constancia tributaria y declaraciones juradas con control de vencimiento.
                </CardDescription>
              </div>
            </div>
            <Button onClick={handleOpenCreate} className="gap-2">
              <Plus className="w-4 h-4" />
              <span>Registrar Documento</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {documents.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-muted/60 flex items-center justify-center mx-auto mb-3 text-muted-foreground">
                <FileText className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-semibold mb-1">Sin documentos registrados</h4>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
                No hay comprobantes tributarios o legales cargados para esta empresa.
              </p>
              <Button onClick={handleOpenCreate} variant="outline" size="sm" className="gap-2">
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Documento</span>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Documento</TableHead>
                  <TableHead>Referencia</TableHead>
                  <TableHead>Fecha Emisión</TableHead>
                  <TableHead>Fecha Vencimiento</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Observaciones</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium text-sm">
                      {DOCUMENT_TYPE_LABELS[doc.documentType] || doc.documentType}
                    </TableCell>
                    <TableCell className="text-xs font-mono">
                      {doc.referenceNumber || "-"}
                    </TableCell>
                    <TableCell className="text-xs">
                      {formatDate(doc.issueDate)}
                    </TableCell>
                    <TableCell className="text-xs">
                      {doc.expiryDate === "9999-12-31" || doc.isExpiryLocked
                        ? "Permanente"
                        : formatDate(doc.expiryDate)}
                    </TableCell>
                    <TableCell>
                      <DocumentExpiryBadge document={doc} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                      {doc.notes || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          onClick={() => handleOpenEdit(doc)}
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTargetId(doc.id)}
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <LegalDocumentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        document={selectedDoc}
        onSuccess={handleSuccess}
      />

      <AlertDialog
        open={Boolean(deleteTargetId)}
        onOpenChange={(open) => !open && setDeleteTargetId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar documento legal?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará el registro del documento del historial de la empresa.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Eliminando...</span>
                </>
              ) : (
                "Eliminar"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
