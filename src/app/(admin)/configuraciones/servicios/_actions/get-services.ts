"use server";

import axios from "axios";
import { redirect, unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import type { Service, ServiceQueryParams } from "@/@core";

export async function getServices(params?: ServiceQueryParams): Promise<Service[]> {
  try {
    const headers = await getAuthHeaders();
    const query = new URLSearchParams();
    if (params?.name) query.set("name", params.name);
    if (params?.isActive !== undefined) query.set("isActive", String(params.isActive));

    const queryString = query.toString() ? `?${query.toString()}` : "";
    const { data } = await api.get<Service[]>(`/services${queryString}`, { headers });
    return data || [];
  } catch (error) {
    unstable_rethrow(error);
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      redirect("/login");
    }
    console.error("Error fetching services:", error);
    return [];
  }
}
