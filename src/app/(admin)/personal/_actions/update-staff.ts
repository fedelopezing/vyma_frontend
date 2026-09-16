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

  const assignedEstId = validated.data.assignedEstablishmentId;

  // Omit client-only properties and sanitize empty strings to null for backend ValidationPipe
  const cleanData = { ...validated.data };
  delete cleanData.assignedLocation;
  delete cleanData.assignedEstablishmentId;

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

    // Si se seleccionó una sucursal para asociar/actualizar asignación
    if (assignedEstId) {
      try {
        const { data: ests } = await api.get<Array<{ id: string; clientId: string }>>(
          "/clients/establishments",
          {
            headers,
          },
        );
        const targetEst = ests?.find((e) => e.id === assignedEstId);
        if (targetEst?.clientId) {
          const startDate = cleanData.hireDate
            ? cleanData.hireDate.split("T")[0]
            : new Date().toISOString().split("T")[0];

          await api.post(
            `/clients/${targetEst.clientId}/establishments/${assignedEstId}/staff`,
            {
              staffMemberId: id,
              startDate,
            },
            { headers },
          );
          revalidatePath(`/clientes/${targetEst.clientId}/establecimientos/${assignedEstId}`);
        }
      } catch (assignError) {
        console.error("Error al asociar colaborador a la sucursal en update:", assignError);
      }
    }

    revalidatePath(`/personal/${id}`);
    revalidatePath("/personal");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el colaborador");
  }
}
