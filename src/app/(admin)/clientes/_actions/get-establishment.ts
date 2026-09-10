"use server";

import axios from "axios";
import { redirect } from "next/navigation";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib";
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
    unstable_rethrow(error);
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      redirect("/login");
    }
    console.error(`Error fetching establishment ${estId}:`, error);
    return null;
  }
}
