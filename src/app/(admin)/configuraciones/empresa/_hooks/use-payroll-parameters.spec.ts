import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePayrollParameters } from "./use-payroll-parameters";
import * as actions from "../_actions/payroll-parameters.actions";
import React from "react";

vi.mock("../_actions/payroll-parameters.actions", () => ({
  getPayrollParameters: vi.fn(),
}));

describe("usePayrollParameters hook", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
    vi.clearAllMocks();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);

  it("utiliza initialData cuando está disponible para la página 1", () => {
    const initialData = {
      data: [
        {
          id: "p-1",
          companyId: 1,
          parameterType: "SMLV" as const,
          value: 3044000,
          currency: "PYG",
          effectiveDate: "2026-10-01",
          description: "SMLV inicial",
          createdAt: "2026-10-01T00:00:00Z",
        },
      ],
      total: 1,
      page: 1,
      limit: 10,
    };

    const { result } = renderHook(
      () => usePayrollParameters({ page: 1 }, initialData),
      { wrapper },
    );

    expect(result.current.data).toEqual(initialData);
  });

  it("llama a getPayrollParameters cuando se consulta una nueva página", async () => {
    const fetchedData = {
      data: [
        {
          id: "p-2",
          companyId: 1,
          parameterType: "TASA_IPS_OBRERO" as const,
          value: 9.5,
          currency: "PYG",
          effectiveDate: "2026-10-01",
          description: null,
          createdAt: "2026-10-01T00:00:00Z",
        },
      ],
      total: 1,
      page: 2,
      limit: 10,
    };

    vi.mocked(actions.getPayrollParameters).mockResolvedValueOnce({
      success: true,
      data: fetchedData,
    });

    const { result } = renderHook(() => usePayrollParameters({ page: 2 }), {
      wrapper,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(fetchedData);
    expect(actions.getPayrollParameters).toHaveBeenCalledWith({ page: 2 });
  });
});
