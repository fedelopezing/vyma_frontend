"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import type { StaffDocument, StaffMember } from "@/@core";

/**
 * Sube un archivo a /media/upload y lo asocia al legajo del colaborador en documentUrls.
 */
export async function uploadStaffDocument(
  staffId: number,
  title: string,
  category: string,
  formData: FormData,
) {
  try {
    const headers = await getAuthHeaders();

    // 1. Enviar el archivo a /media/upload
    const { data: mediaResponse } = await api.post<{ url?: string; data?: { url: string } }>(
      "/media/upload",
      formData,
      {
        headers: {
          ...headers,
          "Content-Type": "multipart/form-data",
        },
      },
    );

    const fileUrl = mediaResponse.url || mediaResponse.data?.url;
    if (!fileUrl) {
      return { success: false, error: "No se obtuvo la URL del archivo subido." };
    }

    // 2. Obtener el colaborador actual para actualizar la lista documentUrls
    const { data: staffMember } = await api.get<StaffMember>(`/staff/${staffId}`, { headers });

    const newDocument: StaffDocument = {
      title,
      url: fileUrl,
      category,
    };

    const currentDocs = staffMember.documentUrls ?? [];
    const updatedDocs = [...currentDocs, newDocument];

    // 3. Guardar lista actualizada en el colaborador
    await api.patch(`/staff/${staffId}`, { documentUrls: updatedDocs }, { headers });

    revalidatePath(`/personal/${staffId}`);
    revalidatePath("/personal");

    return { success: true, document: newDocument };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al subir el documento del colaborador" };
  }
}

/**
 * Elimina un documento específico de la lista documentUrls del colaborador.
 */
export async function deleteStaffDocument(staffId: number, documentUrl: string) {
  try {
    const headers = await getAuthHeaders();

    const { data: staffMember } = await api.get<StaffMember>(`/staff/${staffId}`, { headers });

    const currentDocs = staffMember.documentUrls ?? [];
    const updatedDocs = currentDocs.filter((doc) => doc.url !== documentUrl);

    await api.patch(`/staff/${staffId}`, { documentUrls: updatedDocs }, { headers });

    revalidatePath(`/personal/${staffId}`);
    revalidatePath("/personal");

    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al eliminar el documento" };
  }
}
