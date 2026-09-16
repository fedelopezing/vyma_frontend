"use server";

import axios from "axios";
import { redirect, unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import type { Service } from "@/@core";

export async function getServiceById(id: string): Promise<Service | null> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get<Service>(`/services/${id}`, { headers });
    return data;
  } catch (error) {
    unstable_rethrow(error);
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      redirect("/login");
    }
    console.error(`Error fetching service ${id}:`, error);
    return null;
  }
}
