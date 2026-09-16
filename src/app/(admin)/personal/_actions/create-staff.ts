"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { StaffMemberSchema } from "../_types";
import type { StaffMemberFormData } from "../_types";

export async function createStaff(data: StaffMemberFormData) {
  const headers = await getAuthHeaders();

  const validated = StaffMemberSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  const assignedEstId = validated.data.assignedEstablishmentId;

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
    const res = await api.post("/staff", payload, { headers });
    const createdStaff = res.data;

    // Si se seleccionó una sucursal para asignar al nuevo colaborador
    if (assignedEstId && createdStaff?.id) {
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
              staffMemberId: createdStaff.id,
              startDate,
            },
            { headers },
          );
          revalidatePath(`/clientes/${targetEst.clientId}/establecimientos/${assignedEstId}`);
        }
      } catch (assignError) {
        console.error("Error al asociar colaborador a la sucursal:", assignError);
      }
    }

    revalidatePath("/personal");
    return { success: true, data: createdStaff };
  } catch (error) {
    return handleActionError(error, "Error al crear el colaborador");
  }
}
