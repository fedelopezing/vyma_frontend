"use client";

import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getPayrollParameters } from "../_actions";
import type { PaginatedPayrollParametersResponse } from "@/@core";
import type { PayrollParameterFilters } from "../_types";

/**
 * Hook de React Query para la consulta paginada y filtrada de parámetros de nómina.
 * Soporta paginación sin parpadeos mediante keepPreviousData y precarga opcional desde RSC.
 */
export function usePayrollParameters(
  filters?: PayrollParameterFilters,
  initialData?: PaginatedPayrollParametersResponse,
) {
  return useQuery<PaginatedPayrollParametersResponse>({
    queryKey: ["payroll-parameters", filters],
    queryFn: async () => {
      const result = await getPayrollParameters(filters);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    placeholderData: keepPreviousData,
    initialData:
      initialData && (!filters?.page || filters.page === 1)
        ? initialData
        : undefined,
    staleTime: 30_000,
  });
}
