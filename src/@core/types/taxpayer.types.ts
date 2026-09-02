export type TaxpayerType = "PERSONA_FISICA" | "PERSONA_JURIDICA";
export type TaxpayerStatus = "ACTIVO" | "SUSPENDIDO" | "CANCELADO" | "BLOQUEADO";

export interface TaxpayerLookupResponse {
  found: boolean;
  documentNumber?: string;
  dv?: string;
  ruc?: string;
  businessName?: string;
  taxpayerType?: TaxpayerType;
  status?: TaxpayerStatus;
  address?: string | null;
  city?: string | null;
  fromCache?: boolean;
  manualEntryRequired?: boolean;
  lastSyncedAt?: string;
}

export interface TaxpayerLookupParams {
  document: string;
  country?: string;
}
