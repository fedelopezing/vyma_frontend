"use server";

import { api, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";
import { getAuthHeaders } from "@/lib";
import { Establishment } from "@/@core";

export async function getEstablishmentById(
  clientId: string,
  estId: string,
): Promise<Establishment | null> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get(`/clients/${clientId}/establishments/${estId}`, { headers });
    return data;
  } catch (error) {
    console.error(`Error fetching establishment ${estId}:`, error);
    return null;
  }
}
