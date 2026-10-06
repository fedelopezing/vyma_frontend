import { describe, it, expect } from "vitest";
import {
  timeStringToDecimalHours,
  decimalHoursToTimeString,
  parsePercentage,
  formatPercentage,
  getDefaultValueTypeForParameter,
  formatPayrollValue,
} from "./payroll-value-format";

describe("payroll-value-format utilities", () => {
  describe("timeStringToDecimalHours", () => {
    it("debe convertir HH:MM estándar a horas decimales", () => {
      expect(timeStringToDecimalHours("08:00")).toBe(8);
      expect(timeStringToDecimalHours("08:30")).toBe(8.5);
      expect(timeStringToDecimalHours("07:15")).toBe(7.25);
      expect(timeStringToDecimalHours("07:45")).toBe(7.75);
      expect(timeStringToDecimalHours("00:00")).toBe(0);
      expect(timeStringToDecimalHours("00:30")).toBe(0.5);
    });

    it("debe manejar números o strings decimales directos", () => {
      expect(timeStringToDecimalHours("8")).toBe(8);
      expect(timeStringToDecimalHours("8.5")).toBe(8.5);
    });

    it("debe manejar entradas vacías o inválidas devolviendo 0", () => {
      expect(timeStringToDecimalHours("")).toBe(0);
      expect(timeStringToDecimalHours("invalid")).toBe(0);
      expect(timeStringToDecimalHours(null as unknown as string)).toBe(0);
      expect(timeStringToDecimalHours(undefined as unknown as string)).toBe(0);
    });
  });

  describe("decimalHoursToTimeString", () => {
    it("debe convertir horas decimales a formato HH:MM", () => {
      expect(decimalHoursToTimeString(8)).toBe("08:00");
      expect(decimalHoursToTimeString(8.5)).toBe("08:30");
      expect(decimalHoursToTimeString(7.25)).toBe("07:15");
      expect(decimalHoursToTimeString(7.75)).toBe("07:45");
      expect(decimalHoursToTimeString(0)).toBe("00:00");
      expect(decimalHoursToTimeString(0.5)).toBe("00:30");
    });

    it("debe manejar casos borde devolviendo 00:00", () => {
      expect(decimalHoursToTimeString(-1)).toBe("00:00");
      expect(decimalHoursToTimeString(NaN)).toBe("00:00");
      expect(decimalHoursToTimeString(null as unknown as number)).toBe("00:00");
    });
  });

  describe("parsePercentage", () => {
    it("debe parsear porcentajes con coma o punto decimal", () => {
      expect(parsePercentage("16,5")).toBe(16.5);
      expect(parsePercentage("16.5")).toBe(16.5);
      expect(parsePercentage("9")).toBe(9);
      expect(parsePercentage(9)).toBe(9);
      expect(parsePercentage(16.5)).toBe(16.5);
    });

    it("debe devolver 0 para entradas inválidas o vacías", () => {
      expect(parsePercentage("")).toBe(0);
      expect(parsePercentage("abc")).toBe(0);
      expect(parsePercentage(null as unknown as string)).toBe(0);
    });
  });

  describe("formatPercentage", () => {
    it("debe formatear números con coma decimal", () => {
      expect(formatPercentage(16.5)).toBe("16,5");
      expect(formatPercentage(9)).toBe("9");
      expect(formatPercentage(0)).toBe("0");
      expect(formatPercentage(16.75)).toBe("16,75");
    });
  });

  describe("getDefaultValueTypeForParameter", () => {
    it("debe retornar el valueType correspondiente según el tipo de parámetro", () => {
      expect(getDefaultValueTypeForParameter("SMLV")).toBe("CURRENCY");
      expect(getDefaultValueTypeForParameter("TASA_IPS_OBRERO")).toBe("PERCENTAGE");
      expect(getDefaultValueTypeForParameter("TASA_IPS_PATRONAL")).toBe("PERCENTAGE");
      expect(getDefaultValueTypeForParameter("LIMITE_HORAS_DIURNA")).toBe("HOURS");
      expect(getDefaultValueTypeForParameter("LIMITE_HORAS_NOCTURNA")).toBe("HOURS");
      expect(getDefaultValueTypeForParameter("LIMITE_HORAS_MIXTA")).toBe("HOURS");
    });
  });

  describe("formatPayrollValue", () => {
    it("debe formatear CURRENCY con separador de miles", () => {
      expect(formatPayrollValue(2798309, "CURRENCY", "PYG")).toBe("2.798.309 PYG");
    });

    it("debe formatear PERCENTAGE con coma y símbolo %", () => {
      expect(formatPayrollValue(16.5, "PERCENTAGE")).toBe("16,5%");
      expect(formatPayrollValue(9, "PERCENTAGE")).toBe("9%");
    });

    it("debe formatear DAYS con número entero y sufijo días", () => {
      expect(formatPayrollValue(30, "DAYS")).toBe("30 días");
    });

    it("debe formatear HOURS con formato HH:MM y sufijo hs", () => {
      expect(formatPayrollValue(8, "HOURS")).toBe("08:00 hs");
      expect(formatPayrollValue(8.5, "HOURS")).toBe("08:30 hs");
      expect(formatPayrollValue(7.25, "HOURS")).toBe("07:15 hs");
    });

    it("debe usar fallback según parameterType si valueType no está definido", () => {
      expect(formatPayrollValue(2798309, undefined, "PYG", "SMLV")).toBe("2.798.309 PYG");
      expect(formatPayrollValue(9, undefined, "PYG", "TASA_IPS_OBRERO")).toBe("9%");
      expect(formatPayrollValue(8, undefined, "PYG", "LIMITE_HORAS_DIURNA")).toBe("08:00 hs");
    });

    it("debe formatear correctamente cadenas numéricas con 4 decimales devueltas por PostgreSQL", () => {
      // SMLV devuelto como "3044000.0000"
      expect(formatPayrollValue("3044000.0000", "CURRENCY", "PYG")).toBe("3.044.000 PYG");
      expect(formatPayrollValue("3044000.0000", undefined, "PYG", "SMLV")).toBe("3.044.000 PYG");

      // Tasas devueltas como string "9.0000" o fracción "0.0900"
      expect(formatPayrollValue("9.0000", "PERCENTAGE")).toBe("9%");
      expect(formatPayrollValue("0.0900", "PERCENTAGE")).toBe("9%");
      expect(formatPayrollValue("16.5000", "PERCENTAGE")).toBe("16,5%");
      expect(formatPayrollValue("0.1650", "PERCENTAGE")).toBe("16,5%");

      // Horas devueltas como string "8.0000", "7.5000"
      expect(formatPayrollValue("8.0000", "HOURS")).toBe("08:00 hs");
      expect(formatPayrollValue("7.5000", "HOURS")).toBe("07:30 hs");
      expect(formatPayrollValue("8.0000", undefined, "PYG", "LIMITE_HORAS_DIURNA")).toBe(
        "08:00 hs",
      );
    });
  });
});
