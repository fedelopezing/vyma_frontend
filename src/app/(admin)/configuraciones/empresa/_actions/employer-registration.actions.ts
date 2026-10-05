"use server";

import axios from "axios";
import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError, validateActionInput } from "@/lib";
import {
  CreateEmployerRegistrationSchema,
  type CreateEmployerRegistrationFormData,
} from "../_schemas";
import type { ActionResult, EmployerRegistration } from "@/@core";

const MODULE_PATH = "/configuraciones/empresa";

/**
 * Obtiene el Registro Patronal (IPS / MTESS) del Tenant activo.
 * Si el backend responde 404, retorna data: null para activar modo creación.
 */
export async function getEmployerRegistration(): Promise<
  ActionResult<EmployerRegistration | null>
> {
  try {
    const headers = await getAuthHeaders();
    const res = await api.get<EmployerRegistration>(
      "/tenant-config/employer-registrations",
      { headers },
    );
    return { success: true, data: res.data };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return { success: true, data: null };
    }
    return handleActionError(error, "Error al consultar el registro patronal");
  }
}

/**
 * Guarda (crea o actualiza) el Registro Patronal del Tenant.
 */
export async function saveEmployerRegistration(
  data: CreateEmployerRegistrationFormData,
  isUpdate = false,
): Promise<ActionResult<EmployerRegistration>> {
  const validation = validateActionInput(
    CreateEmployerRegistrationSchema,
    data,
    "Datos del registro patronal inválidos",
  );
  if (!validation.success) return validation.errorResponse;

  try {
    const headers = await getAuthHeaders();
    const res = isUpdate
      ? await api.put<EmployerRegistration>(
          "/tenant-config/employer-registrations",
          validation.data,
          { headers },
        )
      : await api.post<EmployerRegistration>(
          "/tenant-config/employer-registrations",
          validation.data,
          { headers },
        );

    revalidatePath(MODULE_PATH);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al guardar el registro patronal");
  }
}
