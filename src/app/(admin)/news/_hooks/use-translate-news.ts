"use client";

import { useState, useTransition } from "react";
import { useFormContext } from "react-hook-form";
import { toast } from "react-toastify";
import { translateNews } from "../_actions/translate-news";
import type { NewsFormData } from "../_types";

export function useTranslateNews() {
  const { getValues, setValue } = useFormContext<NewsFormData>();
  const [isPending, startTransition] = useTransition();
  const [showConfirm, setShowConfirm] = useState(false);

  const hasEsContent = () => {
    const { tituloEs, resumenEs } = getValues();
    return tituloEs?.trim().length > 0 && resumenEs?.trim().length > 0;
  };

  const hasEnContent = () => {
    const { tituloEn, resumenEn, contenidoEn } = getValues();
    return !!(tituloEn || resumenEn || contenidoEn);
  };

  const runTranslation = () => {
    startTransition(async () => {
      const values = getValues();
      const result = await translateNews({
        tituloEs: values.tituloEs,
        resumenEs: values.resumenEs,
        contenidoEs: values.contenidoEs || "",
      });

      if (result.success) {
        setValue("tituloEn", result.data.tituloEn, { shouldValidate: true, shouldDirty: true });
        setValue("resumenEn", result.data.resumenEn, { shouldValidate: true, shouldDirty: true });
        setValue("contenidoEn", result.data.contenidoEn, {
          shouldValidate: true,
          shouldDirty: true,
        });
        toast.success("¡Traducción completada con IA! Revisa el contenido antes de guardar.");
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleTranslateClick = () => {
    if (!hasEsContent()) {
      toast.warning("Completa el título y resumen en Español antes de traducir.");
      return;
    }
    if (hasEnContent()) {
      setShowConfirm(true);
    } else {
      runTranslation();
    }
  };

  const handleConfirmOverwrite = () => {
    setShowConfirm(false);
    runTranslation();
  };

  return {
    isPending,
    showConfirm,
    setShowConfirm,
    handleTranslateClick,
    handleConfirmOverwrite,
    canTranslate: hasEsContent,
  };
}
