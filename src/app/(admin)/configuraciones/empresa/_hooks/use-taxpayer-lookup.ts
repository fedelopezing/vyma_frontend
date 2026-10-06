"use client";

import { useQuery } from "@tanstack/react-query";
import { lookupTaxpayer } from "@/app/(admin)/clientes/_actions/lookup-taxpayer";
import type { TaxpayerLookupResponse } from "@/@core";

const MIN_DIGITS = 5;

export function useTaxpayerLookup(debouncedDocument: string, country = "PY") {
  const digits = debouncedDocument.replace(/\D/g, "");
  const enabled = digits.length >= MIN_DIGITS;

  return useQuery<TaxpayerLookupResponse>({
    queryKey: ["taxpayer-lookup", debouncedDocument, country],
    queryFn: async () => {
      const result = await lookupTaxpayer({ document: debouncedDocument, country });
      if (!result.success) throw new Error(result.error ?? "Error de consulta");
      return result.data!;
    },
    enabled,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: false,
  });
}
