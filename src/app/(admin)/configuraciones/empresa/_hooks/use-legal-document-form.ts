"use client";

import { useEffect, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import {
  CreateLegalDocumentSchema,
  type CreateLegalDocumentFormData,
  type LegalDocument,
} from "../_types";
import { createLegalDocument, updateLegalDocument } from "../_actions";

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

  const submitForm = (data: CreateLegalDocumentFormData) => {
    startTransition(async () => {
      const res = isEditing && document
        ? await updateLegalDocument(document.id, data)
        : await createLegalDocument(data);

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
    onSubmit: handleSubmit(submitForm),
  };
}
