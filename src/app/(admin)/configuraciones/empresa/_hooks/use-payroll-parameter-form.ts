"use client";

import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import type { ParameterValueType } from "@/@core";
import {
  CreatePayrollParameterSchema,
  type CreatePayrollParameterFormData,
} from "../_schemas/payroll-parameter.schema";
import { createPayrollParameter } from "../_actions/payroll-parameters.actions";
import { getDefaultValueTypeForParameter } from "../_lib/payroll-formatters";

interface UsePayrollParameterFormProps {
  onSuccess?: () => void;
  onClose?: () => void;
}

export function usePayrollParameterForm({
  onSuccess,
  onClose,
}: UsePayrollParameterFormProps = {}) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<CreatePayrollParameterFormData>({
    resolver: zodResolver(CreatePayrollParameterSchema),
    defaultValues: {
      parameterType: "SMLV",
      valueType: "CURRENCY",
      value: 0,
      currency: "PYG",
      effectiveDate: new Date().toISOString().split("T")[0],
      description: "",
    },
  });

  const selectedParamType = useWatch({
    control: form.control,
    name: "parameterType",
  });

  const rawValueType = useWatch({
    control: form.control,
    name: "valueType",
  }) as ParameterValueType | undefined;

  const selectedValueType: ParameterValueType =
    rawValueType || getDefaultValueTypeForParameter(selectedParamType);

  const handleParamTypeChange = (
    newParamType: CreatePayrollParameterFormData["parameterType"],
  ) => {
    form.setValue("parameterType", newParamType);
    const nextValType = getDefaultValueTypeForParameter(newParamType);
    form.setValue("valueType", nextValType);

    if (nextValType === "HOURS") {
      form.setValue("value", 8);
    } else if (nextValType === "PERCENTAGE") {
      const defaultRate =
        newParamType === "TASA_IPS_PATRONAL"
          ? 16.5
          : newParamType === "TASA_IPS_OBRERO"
            ? 9
            : 0;
      form.setValue("value", defaultRate);
    } else {
      form.setValue("value", 0);
    }
  };

  const handleValueTypeChange = (newValType: ParameterValueType) => {
    form.setValue("valueType", newValType);
    if (newValType === "HOURS") {
      form.setValue("value", 8);
    } else {
      form.setValue("value", 0);
    }
  };

  const onSubmit = form.handleSubmit((data: CreatePayrollParameterFormData) => {
    startTransition(async () => {
      const res = await createPayrollParameter(data);
      if (res.success) {
        toast.success("Nueva vigencia del parámetro creada correctamente");
        form.reset();
        onClose?.();
        onSuccess?.();
      } else {
        toast.error(res.error || "Error al crear vigencia");
      }
    });
  });

  return {
    form,
    isPending,
    selectedParamType,
    selectedValueType,
    handleParamTypeChange,
    handleValueTypeChange,
    onSubmit,
  };
}
