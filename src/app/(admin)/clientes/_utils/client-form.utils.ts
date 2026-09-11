import { ClientType } from "@/@core";
import { capitalize } from "@/lib";
import type { ClientFormData } from "../_types";

export const FISCAL_FIELDS = [
  "clientType",
  "ruc",
  "businessName",
  "fantasyName",
  "taxCondition",
  "businessForm",
  "firstName",
  "lastName",
  "birthDate",
];

export const CONTACT_FIELDS = ["emailPrimary", "emailSecondary", "phone"];

export const DOMICILE_FIELDS = ["fiscalAddress"];

/**
 * Parsea el nombre/razón social devuelto por la DNIT para segregar nombres y apellidos.
 * Soporta formatos: 'APELLIDOS, NOMBRES' y 'APELLIDOS NOMBRES'
 */
export function parseTaxpayerName(rawName: string): { lastName: string; firstName: string } {
  if (!rawName) return { lastName: "", firstName: "" };
  const trimmed = rawName.trim();

  // Si viene con coma (formato frecuente DNIT: "APELLIDOS, NOMBRES")
  if (trimmed.includes(",")) {
    const parts = trimmed.split(",").map((s) => s.trim());
    return {
      lastName: capitalize(parts[0] || ""),
      firstName: capitalize(parts.slice(1).join(" ").trim() || ""),
    };
  }

  // Si no tiene coma ("LOPEZ AYALA ANDRES DE JESUS")
  const tokens = trimmed.split(/\s+/);
  if (tokens.length >= 3) {
    return {
      lastName: capitalize(tokens.slice(0, 2).join(" ")),
      firstName: capitalize(tokens.slice(2).join(" ")),
    };
  } else if (tokens.length === 2) {
    return {
      lastName: capitalize(tokens[0]),
      firstName: capitalize(tokens[1]),
    };
  }

  return {
    lastName: capitalize(trimmed),
    firstName: "",
  };
}

/**
 * Normaliza y limpia el payload de cliente antes de enviarlo al Server Action
 */
export function formatClientPayload(data: ClientFormData): ClientFormData {
  const payload: ClientFormData = { ...data };

  if (payload.clientType === ClientType.PERSONA_FISICA) {
    const fullName = `${payload.firstName || ""} ${payload.lastName || ""}`.trim();
    payload.businessName = fullName || `Cliente ${payload.ruc}`;
    payload.businessForm = undefined;
  } else {
    payload.firstName = undefined;
    payload.lastName = undefined;
    payload.birthDate = undefined;
  }

  if (!payload.birthDate?.trim()) payload.birthDate = undefined;
  if (!payload.emailPrimary?.trim()) payload.emailPrimary = undefined;
  if (!payload.emailSecondary?.trim()) payload.emailSecondary = undefined;
  if (!payload.phone?.trim()) payload.phone = undefined;
  if (!payload.fantasyName?.trim()) payload.fantasyName = undefined;

  if (payload.fiscalAddress) {
    const hasAnyValue = Object.values(payload.fiscalAddress).some(
      (val) => val !== null && val !== undefined && val !== "",
    );
    if (!hasAnyValue) {
      payload.fiscalAddress = undefined;
    } else if (!payload.fiscalAddress.displayName?.trim()) {
      const parts = [
        payload.fiscalAddress.addressLine1,
        payload.fiscalAddress.district,
        payload.fiscalAddress.city,
        payload.fiscalAddress.state,
      ].filter((p) => typeof p === "string" && p.trim().length > 0);
      if (parts.length > 0) {
        payload.fiscalAddress.displayName = parts.join(", ");
      }
    }
  }

  return payload;
}
