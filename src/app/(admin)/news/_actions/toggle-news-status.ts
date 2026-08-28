"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import { handleActionError } from "@/lib/api-error";
import type { News, NewsStatus } from "@/@core/types/news.types";

export async function toggleNewsStatus(id: string, newStatus: NewsStatus) {
  try {
    const headers = await getAuthHeaders();
    const response = await api.put<News>(`/news/admin/${id}`, { estado: newStatus }, { headers });

    revalidatePath("/news");
    revalidatePath(`/news/${id}`);
    revalidatePath(`/news/${id}/edit`);

    return { success: true, data: response.data };
  } catch (error) {
    unstable_rethrow(error);
    return handleActionError(error, "Error al cambiar el estado de la noticia");
  }
}
