"use server";

import { api } from "@/lib";
import { getAuthHeaders } from "@/lib";
import { Client } from "@/@core";

export async function getClientById(id: string): Promise<Client | null> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get(`/clients/${id}`, { headers });
    return data;
  } catch (error) {
    console.error(`Error fetching client ${id}:`, error);
    return null;
  }
}
