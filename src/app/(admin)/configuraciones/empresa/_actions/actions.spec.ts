import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getLegalProfile,
  saveLegalProfile,
  getEmployerRegistration,
  saveEmployerRegistration,
  getPayrollParameters,
  createRepresentative,
  deleteLegalDocument,
} from "./index";
import { api, getAuthHeaders } from "@/lib";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib")>();
  return {
    ...actual,
    getAuthHeaders: vi.fn(),
    api: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
  };
});

describe("Empresa Module Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getAuthHeaders).mockResolvedValue({
      Authorization: "Bearer token-123",
      "X-Company-Id": "11111111-2222-3333-4444-555555555555",
    });
  });

  describe("legal-profile.actions", () => {
    it("getLegalProfile retorna data: null cuando el backend devuelve 404", () => {
      const axios404Error = {
        isAxiosError: true,
        response: { status: 404, data: { message: "Not Found" } },
      };
      vi.mocked(api.get).mockRejectedValueOnce(axios404Error);

      return getLegalProfile().then((res) => {
        expect(res.success).toBe(true);
        if (res.success) {
          expect(res.data).toBeNull();
        }
      });
    });

    it("saveLegalProfile valida Zod y retorna 422 con RUC inválido", async () => {
      const invalidData = {
        companyType: "JURIDICA" as const,
        legalName: "Empresa Test",
        taxId: "80123456-9", // DV inválido
        country: "PY",
      };

      const res = await saveLegalProfile(invalidData);
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.statusCode).toBe(422);
        expect(res.error).toBe("Datos del perfil legal inválidos");
      }
      expect(api.post).not.toHaveBeenCalled();
    });

    it("saveLegalProfile llama a POST si isUpdate es false y los datos son válidos", async () => {
      const validData = {
        companyType: "JURIDICA" as const,
        legalName: "Vyma Tech S.A.",
        taxId: "80000013-7",
        country: "PY",
      };

      vi.mocked(api.post).mockResolvedValueOnce({
        data: { id: "p1", ...validData },
      });

      const res = await saveLegalProfile(validData, false);
      expect(res.success).toBe(true);
      expect(api.post).toHaveBeenCalledWith(
        "/tenant-config/legal-profile",
        expect.objectContaining({ legalName: "Vyma Tech S.A." }),
        expect.any(Object),
      );
    });

    it("saveLegalProfile llama a PUT si isUpdate es true", async () => {
      const validUpdate = {
        tradeName: "Nuevo Nombre Fantasía",
      };

      vi.mocked(api.put).mockResolvedValueOnce({
        data: { id: "p1", tradeName: "Nuevo Nombre Fantasía" },
      });

      const res = await saveLegalProfile(validUpdate, true);
      expect(res.success).toBe(true);
      expect(api.put).toHaveBeenCalledWith(
        "/tenant-config/legal-profile",
        expect.objectContaining({ tradeName: "Nuevo Nombre Fantasía" }),
        expect.any(Object),
      );
    });
  });

  describe("employer-registration.actions", () => {
    it("retorna data: null en 404", async () => {
      const axios404 = {
        isAxiosError: true,
        response: { status: 404, data: {} },
      };
      vi.mocked(api.get).mockRejectedValueOnce(axios404);

      const res = await getEmployerRegistration();
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data).toBeNull();
      }
    });

    it("valida campos requeridos y guarda con éxito", async () => {
      vi.mocked(api.post).mockResolvedValueOnce({
        data: { id: "reg-1", ipsEmployerNumber: "12345" },
      });

      const res = await saveEmployerRegistration({ ipsEmployerNumber: "12345" });
      expect(res.success).toBe(true);
      expect(api.post).toHaveBeenCalled();
    });
  });

  describe("representatives.actions", () => {
    it("createRepresentative falla 422 si powerEndDate < powerStartDate", async () => {
      const res = await createRepresentative({
        personType: "FISICA",
        documentType: "CI",
        documentNumber: "123456",
        firstNames: "Ana",
        lastNames: "Gómez",
        powerStartDate: "2026-10-01",
        powerEndDate: "2026-09-01",
      });

      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.statusCode).toBe(422);
      }
      expect(api.post).not.toHaveBeenCalled();
    });
  });

  describe("payroll-parameters.actions", () => {
    it("getPayrollParameters envía parámetros y retorna shape plano", async () => {
      const mockResult = {
        data: [
          {
            id: "param-1",
            parameterType: "SMLV",
            value: 3044000,
            currency: "PYG",
            effectiveDate: "2026-10-01",
          },
        ],
        total: 1,
        page: 1,
        limit: 10,
      };

      vi.mocked(api.get).mockResolvedValueOnce({ data: mockResult });

      const res = await getPayrollParameters({ page: 1, limit: 10 });
      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data.total).toBe(1);
        expect(res.data.data).toHaveLength(1);
      }
    });
  });

  describe("legal-documents.actions", () => {
    it("deleteLegalDocument llama a DELETE con el ID", async () => {
      vi.mocked(api.delete).mockResolvedValueOnce({ data: {} });

      const res = await deleteLegalDocument("doc-uuid-123");
      expect(res.success).toBe(true);
      expect(api.delete).toHaveBeenCalledWith(
        "/tenant-config/legal-documents/doc-uuid-123",
        expect.any(Object),
      );
    });
  });
});
