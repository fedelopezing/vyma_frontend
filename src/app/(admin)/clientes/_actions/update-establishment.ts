"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";
import { EstablishmentSchema } from "../_types";
import type { EstablishmentFormData } from "../_types";

export async function updateEstablishment(
  clientId: string,
  id: string,
  data: EstablishmentFormData,
): Promise<ActionResult> {
  const headers = await getAuthHeaders();

  const validated = EstablishmentSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  // Extraer lat/lon de address o de las propiedades de conveniencia
  const rawLat = validated.data.address?.latitude ?? validated.data.latitude;
  const rawLon = validated.data.address?.longitude ?? validated.data.longitude;
  const lat = rawLat != null && !isNaN(Number(rawLat)) ? Number(rawLat) : null;
  const lon = rawLon != null && !isNaN(Number(rawLon)) ? Number(rawLon) : null;

  // Construir objeto address conforme a AddressDto del backend
  const address = validated.data.address
    ? {
        displayName: validated.data.address.displayName || null,
        addressLine1: validated.data.address.addressLine1 || null,
        addressLine2: validated.data.address.addressLine2 || null,
        street: validated.data.address.street || null,
        housenumber: validated.data.address.housenumber || null,
        district: validated.data.address.district || null,
        city: validated.data.address.city || null,
        state: validated.data.address.state || null,
        postcode: validated.data.address.postcode || null,
        country: validated.data.address.country || null,
        latitude: lat,
        longitude: lon,
        resultType: validated.data.address.resultType || null,
      }
    : lat != null && lon != null
      ? {
          displayName: validated.data.name,
          latitude: lat,
          longitude: lon,
        }
      : undefined;

  // Sanitizar payload según UpdateEstablishmentDto:
  // - NO incluir latitude/longitude en la raíz (NestJS ValidationPipe forbidNonWhitelisted: true lo rechaza)
  // - Convertir strings vacíos a null
  const payload: Record<string, unknown> = {
    name: validated.data.name,
    isHeadquarters: Boolean(validated.data.isHeadquarters),
    cadastralAccount: validated.data.cadastralAccount?.trim() || null,
    padronNumber: validated.data.padronNumber?.trim() || null,
    estateFincaNumber: validated.data.estateFincaNumber?.trim() || null,
    phone: validated.data.phone?.trim() || null,
    email: validated.data.email?.trim() || null,
    locationReference: validated.data.locationReference?.trim() || null,
    geofenceRadiusMeters:
      validated.data.geofenceRadiusMeters != null &&
      !isNaN(Number(validated.data.geofenceRadiusMeters))
        ? Number(validated.data.geofenceRadiusMeters)
        : null,
  };

  if (address) {
    payload.address = address;
  }

  try {
    await api.patch(`/clients/${clientId}/establishments/${id}`, payload, { headers });
    revalidatePath(`/clientes/${clientId}`);
    revalidatePath(`/clientes/${clientId}/establecimientos/${id}`);
    revalidatePath("/clientes/establecimientos");
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el establecimiento");
  }
}
