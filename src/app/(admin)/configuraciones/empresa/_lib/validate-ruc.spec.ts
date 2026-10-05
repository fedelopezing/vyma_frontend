import { describe, it, expect } from "vitest";
import { calculateParaguayDv, isValidRuc, validateRuc } from "./validate-ruc";

describe("validate-ruc utility (Módulo 11 SET / DNIT Paraguay)", () => {
  describe("calculateParaguayDv", () => {
    it("calcula correctamente el DV para bases conocidas", () => {
      // 80000013 -> DV 7
      expect(calculateParaguayDv("80000013")).toBe("7");
      // 80123456 -> DV 5
      expect(calculateParaguayDv("80123456")).toBe("5");
      // 80012345 -> DV 0 (caso resto 0 o 1)
      expect(calculateParaguayDv("80012345")).toBe("0");
      // 80000002 -> DV 1
      expect(calculateParaguayDv("80000002")).toBe("1");
    });

    it("retorna '0' si el documento no contiene dígitos", () => {
      expect(calculateParaguayDv("")).toBe("0");
      expect(calculateParaguayDv("abc")).toBe("0");
    });

    it("ignora caracteres no numéricos en la entrada", () => {
      expect(calculateParaguayDv("80.000.013")).toBe("7");
      expect(calculateParaguayDv("80-000-013")).toBe("7");
    });
  });

  describe("isValidRuc", () => {
    it("retorna true para RUCs válidos", () => {
      expect(isValidRuc("80000013-7")).toBe(true);
      expect(isValidRuc("80123456-5")).toBe(true);
      expect(isValidRuc("80012345-0")).toBe(true);
      expect(isValidRuc("80000002-1")).toBe(true);
      expect(isValidRuc("80000009-9")).toBe(true);
    });

    it("retorna false cuando el dígito verificador es incorrecto", () => {
      // Para base 80123456 el DV esperado es 5
      expect(isValidRuc("80123456-9")).toBe(false);
      expect(isValidRuc("80123456-7")).toBe(false);
      expect(isValidRuc("80000013-0")).toBe(false);
    });

    it("retorna false para formatos inválidos", () => {
      expect(isValidRuc("")).toBe(false);
      expect(isValidRuc("80123456")).toBe(false); // Sin guion ni DV
      expect(isValidRuc("80123456-")).toBe(false); // Guion sin DV
      expect(isValidRuc("80123456-A")).toBe(false); // DV no numérico
      expect(isValidRuc("80123456-78")).toBe(false); // DV de más de un dígito
      expect(isValidRuc("1234-5")).toBe(false); // Menos de 6 dígitos base
      expect(isValidRuc("123456789-5")).toBe(false); // Más de 8 dígitos base
      expect(isValidRuc("abc-1")).toBe(false); // Base no numérica
    });
  });

  describe("validateRuc", () => {
    it("retorna resultado exitoso para RUC válido", () => {
      const res = validateRuc("80000013-7");
      expect(res.isValid).toBe(true);
      expect(res.expectedDv).toBe("7");
      expect(res.receivedDv).toBe("7");
      expect(res.error).toBeUndefined();
    });

    it("retorna error explicativo si el DV no coincide", () => {
      const res = validateRuc("80123456-9");
      expect(res.isValid).toBe(false);
      expect(res.expectedDv).toBe("5");
      expect(res.receivedDv).toBe("9");
      expect(res.error).toContain("Se esperaba '5' pero se recibió '9'");
    });

    it("retorna error de formato si la estructura es inválida", () => {
      const res = validateRuc("80123456");
      expect(res.isValid).toBe(false);
      expect(res.error).toContain("Formato de RUC inválido");
    });
  });
});
