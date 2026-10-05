"use client";

import { useMemo } from "react";
import { calculateParaguayDv, validateRuc } from "../_lib/validate-ruc";

interface UseRucInputOptions {
  value: string;
  onChange: (value: string) => void;
  externalError?: string;
}

export interface UseRucInputReturn {
  isValid: boolean;
  isSuggested: boolean;
  suggestedFormatted: string | null;
  errorMessage: string | undefined;
  applySuggested: () => void;
}

/**
 * Hook para encapsular el análisis en tiempo real del RUC y su Dígito Verificador (Módulo 11 DNIT).
 */
export function useRucInput({
  value,
  onChange,
  externalError,
}: UseRucInputOptions): UseRucInputReturn {
  const analysis = useMemo(() => {
    const trimmed = (value || "").trim();
    if (!trimmed) {
      return { isValid: false, isSuggested: false, expectedDv: null, inlineError: undefined };
    }

    // Caso con guion: validar formato completo y dígito verificador
    if (trimmed.includes("-")) {
      const res = validateRuc(trimmed);
      return {
        isValid: res.isValid,
        isSuggested: false,
        expectedDv: res.expectedDv || null,
        inlineError: res.error,
      };
    }

    // Caso sin guion: si tiene longitud base válida (6 a 8 dígitos), sugerir el DV
    const cleanDigits = trimmed.replace(/\D/g, "");
    if (cleanDigits.length >= 6 && cleanDigits.length <= 8) {
      const dv = calculateParaguayDv(cleanDigits);
      return {
        isValid: false,
        isSuggested: true,
        expectedDv: dv,
        inlineError: undefined,
      };
    }

    return { isValid: false, isSuggested: false, expectedDv: null, inlineError: undefined };
  }, [value]);

  const cleanDigits = (value || "").trim().replace(/\D/g, "");
  const suggestedFormatted =
    analysis.isSuggested && analysis.expectedDv
      ? `${cleanDigits}-${analysis.expectedDv}`
      : null;

  const applySuggested = () => {
    if (suggestedFormatted) {
      onChange(suggestedFormatted);
    }
  };

  // Prioridad del mensaje de error: error de validación inline > error externo
  const errorMessage = analysis.inlineError || (analysis.isValid ? undefined : externalError);

  return {
    isValid: analysis.isValid,
    isSuggested: analysis.isSuggested,
    suggestedFormatted,
    errorMessage,
    applySuggested,
  };
}
