"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { StaffMemberSchema } from "../_types";
import type { StaffMemberFormData } from "../_types";

export async function updateStaff(id: number, data: StaffMemberFormData) {
  const headers = await getAuthHeaders();

  const validated = StaffMemberSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  // Omit client-only properties and sanitize empty strings to null for backend ValidationPipe
  const cleanData = { ...validated.data };
  delete cleanData.assignedLocation;

  const payload = {
    ...cleanData,
    phone: cleanData.phone?.trim() || null,
    email: cleanData.email?.trim() || null,
    birthDate: cleanData.birthDate?.trim() || null,
    terminationDate: cleanData.terminationDate?.trim() || null,
    bankName: cleanData.bankName?.trim() || null,
    bankAccountNumber: cleanData.bankAccountNumber?.trim() || null,
    address: cleanData.address ?? null,
  };

  try {
    const res = await api.patch(`/staff/${id}`, payload, { headers });
    revalidatePath(`/personal/${id}`);
    revalidatePath("/personal");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el colaborador");
  }
}
