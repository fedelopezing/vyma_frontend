"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import type { NewsFormData } from "../_types";
import type { News } from "@/@core/types/news.types";

export async function createNews(data: NewsFormData) {
  try {
    const headers = await getAuthHeaders();
    const response = await api.post<News>("/news/admin", data, { headers });

    revalidatePath("/news");

    return { success: true, data: response.data };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al crear la noticia. Por favor, intenta nuevamente." };
  }
}
