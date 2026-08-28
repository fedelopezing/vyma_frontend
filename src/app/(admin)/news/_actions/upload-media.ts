"use server";

import { getAuthHeaders, handleActionError } from "@/lib";

/**
 * Sube una imagen de portada al endpoint /media/upload y retorna la URL.
 */
export async function uploadMedia(formData: FormData) {
  try {
    const rawHeaders = await getAuthHeaders();
    const headers: Record<string, string> = {};
    for (const [k, v] of Object.entries(rawHeaders)) {
      if (v !== undefined) headers[k] = v;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3100";

    const response = await fetch(`${apiUrl}/api/v1/media/upload`, {
      method: "POST",
      headers,
      body: formData,
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: "Error HTTP " + response.status };
      }
      return handleActionError(
        { response: { status: response.status, data: errorData } },
        "Error al subir la imagen",
      );
    }

    const mediaResponse = await response.json();
    const fileUrl =
      mediaResponse.url || mediaResponse.data?.url || mediaResponse.publicId
        ? mediaResponse.url
        : undefined;

    if (!fileUrl) {
      return { success: false as const, error: "No se obtuvo la URL de la imagen subida." };
    }

    return { success: true as const, url: fileUrl };
  } catch (error: unknown) {
    return handleActionError(error, "Error al subir la imagen");
  }
}
