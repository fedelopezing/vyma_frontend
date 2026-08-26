"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";

export async function deleteNews(id: string) {
  try {
    const headers = await getAuthHeaders();
    await api.delete(`/news/admin/${id}`, { headers });

    revalidatePath("/news");

    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al eliminar la noticia." };
  }
}
