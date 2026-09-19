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
  const cleanData = validated.data;

  // Construir payload limpio y estricto coincidente con CreateStaffMemberDto de backend Swagger
  const payload: Record<string, unknown> = {
    firstName: cleanData.firstName.trim(),
    lastName: cleanData.lastName.trim(),
    nationalId: cleanData.nationalId.trim(),
    hireDate: cleanData.hireDate.split("T")[0],
    gender: cleanData.gender,
    contractType: cleanData.contractType,
    paymentType: cleanData.paymentType,
    baseSalary: Number(cleanData.baseSalary) || 0,
    hasIpsCoverage: Boolean(cleanData.hasIpsCoverage),
  };

  if (cleanData.positionId) {
    payload.positionId = Number(cleanData.positionId);
  }

  if (cleanData.userId) {
    payload.userId = Number(cleanData.userId);
  }

  if (cleanData.phone?.trim()) {
    payload.phone = cleanData.phone.trim();
  }

  if (cleanData.email?.trim()) {
    payload.email = cleanData.email.trim();
  }

  if (cleanData.birthDate?.trim()) {
    payload.birthDate = cleanData.birthDate.split("T")[0];
  }

  if (cleanData.terminationDate?.trim()) {
    payload.terminationDate = cleanData.terminationDate.split("T")[0];
  }

  if (
    cleanData.hourlyRate !== undefined &&
    cleanData.hourlyRate !== null &&
    !isNaN(Number(cleanData.hourlyRate)) &&
    Number(cleanData.hourlyRate) > 0
  ) {
    payload.hourlyRate = Number(cleanData.hourlyRate);
  }

  if (cleanData.bankName?.trim()) {
    payload.bankName = cleanData.bankName.trim();
  }

  if (cleanData.bankAccountNumber?.trim()) {
    payload.bankAccountNumber = cleanData.bankAccountNumber.trim();
  }

  if (cleanData.address) {
    payload.address = cleanData.address;
  }

  try {
    const res = await api.post("/staff", payload, { headers });
    const createdStaff = res.data;

    // Si se seleccionó una sucursal para asignar al nuevo colaborador
    if (assignedEstId && assignedEstId !== "none" && createdStaff?.id) {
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
              staffMemberId: Number(createdStaff.id),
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
