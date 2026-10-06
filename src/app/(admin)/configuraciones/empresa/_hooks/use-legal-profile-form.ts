"use client";

import { useState, useEffect, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { capitalize } from "@/lib";
import {
  CreateLegalProfileSchema,
  type CreateLegalProfileFormData,
  type LegalProfile,
} from "../_types";
import { saveLegalProfile } from "../_actions";
import { useTaxpayerLookup } from "./use-taxpayer-lookup";

interface UseLegalProfileFormProps {
  initialProfile: LegalProfile | null;
  onSuccess?: () => void;
}

export function useLegalProfileForm({
  initialProfile,
  onSuccess,
}: UseLegalProfileFormProps) {
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(initialProfile);

  const form = useForm<CreateLegalProfileFormData>({
    resolver: zodResolver(CreateLegalProfileSchema),
    defaultValues: {
      companyType: initialProfile?.companyType || "JURIDICA",
      legalName: initialProfile?.legalName || "",
      tradeName: initialProfile?.tradeName || "",
      taxId: initialProfile?.taxId || "",
      country: initialProfile?.country || "PY",
      cadastralAccount: initialProfile?.cadastralAccount || "",
      propertyNumber: initialProfile?.propertyNumber || "",
    },
  });

  // Debounced RUC lookup
  const rawTaxId = useWatch({ control: form.control, name: "taxId" });
  const [debouncedTaxId, setDebouncedTaxId] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTaxId(rawTaxId || "");
    }, 600);
    return () => clearTimeout(timer);
  }, [rawTaxId]);

  // Don't auto-lookup on mount if it's the already saved initialProfile taxId
  const shouldLookup = Boolean(
    debouncedTaxId &&
      (!initialProfile || debouncedTaxId !== initialProfile.taxId)
  );

  const {
    data: taxpayerData,
    isFetching: isLookingUp,
    isError: isLookupError,
  } = useTaxpayerLookup(shouldLookup ? debouncedTaxId : "");

  useEffect(() => {
    if (!shouldLookup || !taxpayerData) return;

    if (taxpayerData.found) {
      if (taxpayerData.ruc) {
        form.setValue("taxId", taxpayerData.ruc, { shouldValidate: true });
      }

      if (taxpayerData.businessName) {
        const formattedName = capitalize(taxpayerData.businessName);
        form.setValue("legalName", formattedName, { shouldValidate: true });

        const currentTrade = form.getValues("tradeName");
        if (!currentTrade) {
          form.setValue("tradeName", formattedName, { shouldValidate: true });
        }
      }

      if (taxpayerData.taxpayerType === "PERSONA_JURIDICA") {
        form.setValue("companyType", "JURIDICA", { shouldValidate: true });
      } else if (taxpayerData.taxpayerType === "PERSONA_FISICA") {
        form.setValue("companyType", "FISICA", { shouldValidate: true });
      }

      form.setValue("country", "PY", { shouldValidate: true });

      toast.success(
        `Contribuyente encontrado: ${taxpayerData.businessName || taxpayerData.ruc}`
      );
    } else if (taxpayerData.manualEntryRequired) {
      if (taxpayerData.ruc) {
        form.setValue("taxId", taxpayerData.ruc, { shouldValidate: false });
      }
      toast.warning(
        "Contribuyente no encontrado en el padrón. Completa los datos manualmente."
      );
    }
  }, [taxpayerData, shouldLookup, form]);

  useEffect(() => {
    if (shouldLookup && isLookupError) {
      toast.warning(
        "No se pudo consultar el padrón tributario. Ingresa los datos manualmente."
      );
    }
  }, [isLookupError, shouldLookup]);

  const onSubmit = (data: CreateLegalProfileFormData) => {
    startTransition(async () => {
      const result = await saveLegalProfile(data, isEditing);
      if (result.success) {
        toast.success(
          isEditing
            ? "Perfil legal actualizado exitosamente"
            : "Perfil legal registrado exitosamente"
        );
        onSuccess?.();
      } else {
        toast.error(result.error || "Ocurrió un error al guardar el perfil legal");
      }
    });
  };

  return {
    form,
    isPending,
    isEditing,
    isLookingUp,
    onSubmit: form.handleSubmit(onSubmit),
  };
}
