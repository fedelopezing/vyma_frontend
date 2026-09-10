"use server";

import { api } from "@/lib";
import { getAuthHeaders } from "@/lib";
import { Establishment } from "@/@core";

export async function getAllEstablishments(): Promise<Establishment[]> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get<Establishment[]>("/clients/establishments", { headers });
    return data || [];
  } catch (error) {
    console.error("Error fetching all establishments:", error);
    return [];
  }
}
