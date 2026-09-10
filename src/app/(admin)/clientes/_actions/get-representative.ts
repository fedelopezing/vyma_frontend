"use server";

import axios from "axios";
import { redirect } from "next/navigation";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib";
import { getAuthHeaders } from "@/lib";
import { ClientRepresentative } from "@/@core";

export async function getRepresentativeById(
  clientId: string,
  repId: string,
): Promise<ClientRepresentative | null> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get(`/clients/${clientId}/representatives`, { headers });
    const reps = data as ClientRepresentative[];
    return reps.find((r) => r.id === repId) || null;
  } catch (error) {
    unstable_rethrow(error);
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      redirect("/login");
    }
    console.error(`Error fetching representative ${repId}:`, error);
    return null;
  }
}
