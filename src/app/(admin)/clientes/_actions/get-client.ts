"use server";

import axios from "axios";
import { redirect } from "next/navigation";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib";
import { getAuthHeaders } from "@/lib";
import { Client } from "@/@core";

export async function getClientById(id: string): Promise<Client | null> {
  try {
    const headers = await getAuthHeaders();
    const { data } = await api.get(`/clients/${id}`, { headers });
    return data;
  } catch (error) {
    // Re-lanzar errores de control de flujo de Next.js (redirect, notFound)
    unstable_rethrow(error);
    // Si el backend devuelve 401, la sesión expiró — redirigir al login
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      redirect("/login");
    }
    console.error(`Error fetching client ${id}:`, error);
    return null;
  }
}
