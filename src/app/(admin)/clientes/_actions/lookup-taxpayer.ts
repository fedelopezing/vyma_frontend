"use server";

import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { TaxpayerLookupResponse, TaxpayerLookupParams } from "@/@core";
import type { ActionResult } from "@/@core";

export async function lookupTaxpayer(
  params: TaxpayerLookupParams,
): Promise<ActionResult<TaxpayerLookupResponse>> {
  const headers = await getAuthHeaders();

  // Guardia mínima: 5 dígitos numéricos para evitar llamadas prematuras
  const digits = params.document.replace(/\D/g, "");
  if (digits.length < 5) {
    return { success: false, statusCode: 400, error: "Documento muy corto para consultar" };
  }

  try {
    const { data } = await api.get("/taxpayers/lookup", {
      headers,
      params: { document: params.document, country: params.country ?? "PY" },
    });
    return { success: true, data };
  } catch (error) {
    return handleActionError(error, "Error al consultar el contribuyente");
  }
}
