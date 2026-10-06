import { describe, it, expect } from "vitest";
import { z } from "zod";
import { validateActionInput, handleActionError } from "../api-error";

describe("api-error utilities", () => {
  describe("validateActionInput", () => {
    const TestSchema = z.object({
      name: z.string().min(3, "Mínimo 3 caracteres"),
      age: z.number().min(18, "Debe ser mayor de edad"),
    });

    it("retorna success: true y datos tipados cuando es válido", () => {
      const input = { name: "Carlos", age: 25 };
      const res = validateActionInput(TestSchema, input);

      expect(res.success).toBe(true);
      if (res.success) {
        expect(res.data).toEqual(input);
      }
    });

    it("retorna success: false, statusCode: 422 y fieldErrors normalizados cuando falla", () => {
      const input = { name: "Al", age: 15 };
      const res = validateActionInput(TestSchema, input, "Formulario inválido");

      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.errorResponse.statusCode).toBe(422);
        expect(res.errorResponse.error).toBe("Formulario inválido");
        expect(res.errorResponse.details).toHaveProperty("name");
        expect(res.errorResponse.details).toHaveProperty("age");
      }
    });

    it("aplica el mensaje por defecto si no se pasa fallbackMessage", () => {
      const res = validateActionInput(TestSchema, {});
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.errorResponse.error).toBe("Datos de formulario inválidos");
      }
    });
  });

  describe("handleActionError", () => {
    it("devuelve mensaje de error estándar para Error genérico", () => {
      const res = handleActionError(new Error("Fallo de red"));
      expect(res.success).toBe(false);
      expect(res.statusCode).toBe(500);
      expect(res.error).toBe("Fallo de red");
    });
  });
});
