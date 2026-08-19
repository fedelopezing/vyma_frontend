"use server";

import { api, handleActionError } from "@/lib";
import type { ActionResult } from "@/@core";
import { getAuthHeaders } from "@/lib";
import { ClientContract } from "@/@core";

export async function getContractById(
  clientId: string,
  estId: string,
  contractId: string,
): Promise<ClientContract | null> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get(`/clients/${clientId}/establishments/${estId}/contracts`, {
      headers,
    });
    const contracts = data as ClientContract[];
    return contracts.find((c) => c.id === contractId) || null;
  } catch (error) {
    console.error(`Error fetching contract ${contractId}:`, error);
    return null;
  }
}
