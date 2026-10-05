"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { deleteLegalDocument } from "../_actions";
import type { LegalDocument } from "@/@core";

interface UseLegalDocumentsTableProps {
  initialDocuments: LegalDocument[];
}

export function useLegalDocumentsTable({ initialDocuments }: UseLegalDocumentsTableProps) {
  const router = useRouter();
  const [documents, setDocuments] = useState<LegalDocument[]>(initialDocuments);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<LegalDocument | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const handleOpenCreate = () => {
    setSelectedDoc(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (doc: LegalDocument) => {
    setSelectedDoc(doc);
    setDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!deleteTargetId) return;

    startDeleteTransition(async () => {
      const res = await deleteLegalDocument(deleteTargetId);
      if (res.success) {
        toast.success("Documento legal eliminado");
        setDocuments((prev) => prev.filter((d) => d.id !== deleteTargetId));
        setDeleteTargetId(null);
        router.refresh();
      } else {
        toast.error(res.error);
      }
    });
  };

  const handleSuccess = () => {
    router.refresh();
  };

  return {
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
  };
}
