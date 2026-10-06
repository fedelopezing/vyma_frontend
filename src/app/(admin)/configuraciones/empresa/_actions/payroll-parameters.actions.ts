"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError, validateActionInput } from "@/lib";
import {
  CreatePayrollParameterSchema,
  type CreatePayrollParameterFormData,
} from "../_schemas";
import type {
  ActionResult,
  PayrollParameter,
  PaginatedPayrollParametersResponse,
  CurrentPayrollParameterQueryParams,
  PayrollParameterQueryParams,
} from "@/@core";
import type { PayrollParameterFilters } from "../_types";

const MODULE_PATH = "/configuraciones/empresa";

/**
 * Obtiene la lista paginada y filtrada de parámetros de nómina.
 * Shape plano confirmado por backend: { data: PayrollParameter[], total, page, limit }.
 */
export async function getPayrollParameters(
  filters?: PayrollParameterFilters,
): Promise<ActionResult<PaginatedPayrollParametersResponse>> {
  try {
    const headers = await getAuthHeaders();
    const params: PayrollParameterQueryParams = {
      ...(filters?.parameterType ? { parameterType: filters.parameterType } : {}),
      ...(filters?.dateFrom ? { dateFrom: filters.dateFrom } : {}),
      ...(filters?.dateTo ? { dateTo: filters.dateTo } : {}),
      page: filters?.page || 1,
      limit: filters?.limit || 10,
    };

    const res = await api.get<PaginatedPayrollParametersResponse>(
      "/tenant-config/payroll-parameters",
      { headers, params },
    );
    const sanitizedData: PaginatedPayrollParametersResponse = {
      ...res.data,
      data: (res.data.data || []).map((item) => ({
        ...item,
        value: typeof item.value === "number" ? item.value : Number(item.value) || 0,
      })),
    };
    return { success: true, data: sanitizedData };
  } catch (error) {
    return handleActionError(error, "Error al obtener parámetros de nómina");
  }
}

/**
 * Obtiene el valor vigente de un parámetro a una fecha dada.
 */
export async function getCurrentPayrollParameter(
  query: CurrentPayrollParameterQueryParams,
): Promise<ActionResult<PayrollParameter>> {
  try {
    const headers = await getAuthHeaders();
    const res = await api.get<PayrollParameter>(
      "/tenant-config/payroll-parameters/current",
      { headers, params: query },
    );
    const sanitized: PayrollParameter = {
      ...res.data,
      value: typeof res.data.value === "number" ? res.data.value : Number(res.data.value) || 0,
    };
    return { success: true, data: sanitized };
  } catch (error) {
    return handleActionError(error, "Error al consultar el parámetro vigente");
  }
}

/**
 * Registra una nueva vigencia de un parámetro de nómina.
 */
export async function createPayrollParameter(
  data: CreatePayrollParameterFormData,
): Promise<ActionResult<PayrollParameter>> {
  const validation = validateActionInput(
    CreatePayrollParameterSchema,
    data,
    "Datos del parámetro inválidos",
  );
  if (!validation.success) return validation.errorResponse;

  try {
    const headers = await getAuthHeaders();
    const res = await api.post<PayrollParameter>(
      "/tenant-config/payroll-parameters",
      validation.data,
      { headers },
    );
    revalidatePath(MODULE_PATH);
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al crear la nueva vigencia del parámetro");
  }
}

/**
 * Elimina una vigencia de parámetro por ID (soft-delete).
 */
export async function deletePayrollParameter(
  id: string,
): Promise<ActionResult<void>> {
  try {
    const headers = await getAuthHeaders();
    await api.delete(`/tenant-config/payroll-parameters/${id}`, { headers });
    revalidatePath(MODULE_PATH);
    return { success: true, data: undefined };
  } catch (error) {
    return handleActionError(error, "Error al eliminar el parámetro");
  }
}
