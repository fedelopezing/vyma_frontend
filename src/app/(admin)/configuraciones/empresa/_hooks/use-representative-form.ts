"use client";

import { useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import {
  CreateLegalRepresentativeSchema,
  type CreateLegalRepresentativeFormData,
  type LegalRepresentative,
} from "../_types";
import { createRepresentative, updateRepresentative } from "../_actions";

interface UseRepresentativeFormProps {
  representative: LegalRepresentative | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const EMPTY_VALUES: CreateLegalRepresentativeFormData = {
  personType: "FISICA",
  documentType: "CI",
  documentNumber: "",
  firstNames: "",
  lastNames: "",
  email: "",
  phone: "",
  powerStartDate: "",
  powerEndDate: "",
};

export function useRepresentativeForm({
  representative,
  open,
  onOpenChange,
  onSuccess,
}: UseRepresentativeFormProps) {
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(representative);

  const form = useForm<CreateLegalRepresentativeFormData>({
    resolver: zodResolver(CreateLegalRepresentativeSchema),
    defaultValues: EMPTY_VALUES,
  });

  useEffect(() => {
    if (representative) {
      form.reset({
        personType: representative.personType,
        documentType: representative.documentType,
        documentNumber: representative.documentNumber,
        firstNames: representative.firstNames,
        lastNames: representative.lastNames,
        email: representative.email || "",
        phone: representative.phone || "",
        powerStartDate: representative.powerStartDate?.split("T")[0] || "",
        powerEndDate: representative.powerEndDate?.split("T")[0] || "",
      });
    } else {
      form.reset(EMPTY_VALUES);
    }
  }, [representative, form, open]);

  const onSubmit = (data: CreateLegalRepresentativeFormData) => {
    startTransition(async () => {
      const result =
        isEditing && representative
          ? await updateRepresentative(representative.id, data)
          : await createRepresentative(data);

      if (result.success) {
        toast.success(
          isEditing
            ? "Representante legal actualizado"
            : "Representante legal registrado exitosamente",
        );
        onOpenChange(false);
        onSuccess?.();
      } else {
        toast.error(result.error);
      }
    });
  };

  return {
    ...form,
    onSubmit: form.handleSubmit(onSubmit),
    isPending,
    isEditing,
  };
}
