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
  const cleanData = validated.data;

  // Construir payload limpio coincidente con UpdateStaffMemberDto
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
    !isNaN(Number(cleanData.hourlyRate))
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
    const res = await api.patch(`/staff/${id}`, payload, { headers });

    // Sincronizar sucursal asignada (asociar nueva, desasociar previa si cambió o se quitó)
    try {
      const { data: ests } = await api.get<
        Array<{
          id: string;
          clientId: string;
          staffAssignments?: Array<{ staffMemberId?: number | string; id?: number | string }>;
        }>
      >("/clients/establishments", { headers });

      // Detectar asignaciones actuales de este colaborador
      const currentAssignments: Array<{ estId: string; clientId: string }> = [];
      if (ests && Array.isArray(ests)) {
        for (const est of ests) {
          const hasThisStaff = est.staffAssignments?.some(
            (a) => Number(a.staffMemberId ?? a.id) === Number(id),
          );
          if (hasThisStaff) {
            currentAssignments.push({ estId: est.id, clientId: est.clientId });
          }
        }
      }

      const validNewEstId =
        assignedEstId && assignedEstId !== "none" ? assignedEstId : null;

      // 1. Si tenía asignaciones en otras sedes que ya no corresponden, desasignar
      for (const curr of currentAssignments) {
        if (curr.estId !== validNewEstId) {
          try {
            await api.delete(
              `/clients/${curr.clientId}/establishments/${curr.estId}/staff/${id}`,
              { headers },
            );
            revalidatePath(`/clientes/${curr.clientId}/establecimientos/${curr.estId}`);
          } catch (unassignErr) {
            console.error("Error al desasignar de sucursal previa:", unassignErr);
          }
        }
      }

      // 2. Si se seleccionó una nueva sucursal y aún no está asignado allí
      if (validNewEstId) {
        const alreadyAssigned = currentAssignments.some((c) => c.estId === validNewEstId);
        if (!alreadyAssigned) {
          const targetEst = ests?.find((e) => e.id === validNewEstId);
          if (targetEst?.clientId) {
            const startDate = cleanData.hireDate
              ? cleanData.hireDate.split("T")[0]
              : new Date().toISOString().split("T")[0];

            await api.post(
              `/clients/${targetEst.clientId}/establishments/${validNewEstId}/staff`,
              {
                staffMemberId: id,
                startDate,
              },
              { headers },
            );
            revalidatePath(`/clientes/${targetEst.clientId}/establecimientos/${validNewEstId}`);
          }
        }
      }
    } catch (syncError) {
      console.error("Error al sincronizar sucursales en update:", syncError);
    }

    revalidatePath(`/personal/${id}`);
    revalidatePath("/personal");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el colaborador");
  }
}
