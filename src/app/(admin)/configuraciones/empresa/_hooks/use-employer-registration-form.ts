"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import {
  CreateEmployerRegistrationSchema,
  type CreateEmployerRegistrationFormData,
  type EmployerRegistration,
} from "../_types";
import { saveEmployerRegistration } from "../_actions";

interface UseEmployerRegistrationFormProps {
  initialRegistration: EmployerRegistration | null;
  onSuccess?: () => void;
}

export function useEmployerRegistrationForm({
  initialRegistration,
  onSuccess,
}: UseEmployerRegistrationFormProps) {
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(initialRegistration);

  const form = useForm<CreateEmployerRegistrationFormData>({
    resolver: zodResolver(CreateEmployerRegistrationSchema),
    defaultValues: {
      ipsEmployerNumber: initialRegistration?.ipsEmployerNumber || "",
      mtessReopNumber: initialRegistration?.mtessReopNumber || "",
      riskCategory: initialRegistration?.riskCategory || undefined,
    },
  });

  const onSubmit = (data: CreateEmployerRegistrationFormData) => {
    startTransition(async () => {
      const result = await saveEmployerRegistration(data, isEditing);
      if (result.success) {
        toast.success(
          isEditing
            ? "Registro patronal actualizado correctamente"
            : "Registro patronal guardado correctamente",
        );
        onSuccess?.();
      } else {
        toast.error(result.error || "Ocurrió un error al guardar el registro patronal");
      }
    });
  };

  return {
    form,
    isPending,
    isEditing,
    onSubmit: form.handleSubmit(onSubmit),
  };
}
