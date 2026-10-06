"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import {
  CreateLegalDocumentSchema,
  type CreateLegalDocumentFormData,
  type LegalDocument,
} from "../_types";
import { createLegalDocument, updateLegalDocument } from "../_actions";
import { validateAttachment } from "../_lib/file-validation";
import { buildLegalDocumentFormData } from "../_lib/legal-document-form-data";

interface UseLegalDocumentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  document: LegalDocument | null;
  onSuccess?: () => void;
}

const DEFAULT_FORM_VALUES: CreateLegalDocumentFormData = {
  documentType: "CEDULA_TRIBUTARIA",
  referenceNumber: "",
  issueDate: "",
  expiryDate: "",
  notes: "",
};

export function useLegalDocumentForm({
  open,
  onOpenChange,
  document,
  onSuccess,
}: UseLegalDocumentFormProps) {
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(document);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [removeExistingFile, setRemoveExistingFile] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateLegalDocumentFormData>({
    resolver: zodResolver(CreateLegalDocumentSchema),
    defaultValues: DEFAULT_FORM_VALUES,
  });

  const selectedDocType = useWatch({ control, name: "documentType" });
  const isForm101 = selectedDocType === "DECLARACION_RENTA_101";

  const currentDocId = document?.id ?? null;
  const [prevDocId, setPrevDocId] = useState<string | null>(currentDocId);
  const [prevOpen, setPrevOpen] = useState(open);

  if (currentDocId !== prevDocId || open !== prevOpen) {
    setPrevDocId(currentDocId);
    setPrevOpen(open);
    setSelectedFile(null);
    setRemoveExistingFile(false);
    setFileError(null);
  }

  useEffect(() => {
    if (document) {
      reset({
        documentType: document.documentType,
        referenceNumber: document.referenceNumber || "",
        issueDate: document.issueDate?.split("T")[0] || "",
        expiryDate:
          document.expiryDate === "9999-12-31"
            ? ""
            : document.expiryDate?.split("T")[0] || "",
        notes: document.notes || "",
      });
    } else {
      reset(DEFAULT_FORM_VALUES);
    }
  }, [document, reset, open]);

  const handleSetFile = (file: File | null) => {
    if (!file) {
      setSelectedFile(null);
      setFileError(null);
      return;
    }

    const validation = validateAttachment(file);
    if (!validation.isValid) {
      setFileError(validation.error || "Archivo inválido");
      setSelectedFile(null);
      return;
    }

    setFileError(null);
    setSelectedFile(file);
    setRemoveExistingFile(false);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setFileError(null);
  };

  const handleToggleRemoveExisting = () => {
    setRemoveExistingFile((prev) => {
      const next = !prev;
      if (next) {
        setSelectedFile(null);
        setFileError(null);
      }
      return next;
    });
  };

  const submitForm = (data: CreateLegalDocumentFormData) => {
    if (fileError) {
      toast.error(fileError);
      return;
    }

    startTransition(async () => {
      const formData = buildLegalDocumentFormData(data, {
        file: selectedFile,
        removeFile: removeExistingFile,
      });

      const res = isEditing && document
        ? await updateLegalDocument(document.id, formData)
        : await createLegalDocument(formData);

      if (res.success) {
        toast.success(
          isEditing
            ? "Documento legal actualizado correctamente"
            : "Documento legal registrado exitosamente",
        );
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(res.error);
      }
    });
  };

  return {
    register,
    control,
    errors,
    isPending,
    isEditing,
    isForm101,
    selectedFile,
    removeExistingFile,
    fileError,
    setFile: handleSetFile,
    clearFile: handleClearFile,
    toggleRemoveExisting: handleToggleRemoveExisting,
    onSubmit: handleSubmit(submitForm),
  };
}
