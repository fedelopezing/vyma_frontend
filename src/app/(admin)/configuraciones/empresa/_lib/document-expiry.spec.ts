import { describe, it, expect } from "vitest";
import {
  getDocumentExpiryInfo,
  isDocumentExpired,
  isDocumentExpiringSoon,
} from "./document-expiry";

describe("document-expiry utility", () => {
  const refDate = "2026-10-05";

  it("identifica documentos locked o sin vencimiento ('9999-12-31')", () => {
    const info = getDocumentExpiryInfo("9999-12-31", { referenceDate: refDate });
    expect(info.status).toBe("ok");
    expect(info.isLocked).toBe(true);
    expect(info.daysRemaining).toBe(Infinity);
    expect(info.label).toBe("Sin vencimiento");
  });

  it("identifica documentos con isLocked: true independientemente de la fecha", () => {
    const info = getDocumentExpiryInfo("2026-01-01", {
      referenceDate: refDate,
      isLocked: true,
    });
    expect(info.status).toBe("ok");
    expect(info.isLocked).toBe(true);
    expect(info.daysRemaining).toBe(Infinity);
  });

  it("detecta el límite exacto de 30 días como 'por_vencer'", () => {
    // ref: 2026-10-05 + 30 días = 2026-11-04
    const info30 = getDocumentExpiryInfo("2026-11-04", { referenceDate: refDate });
    expect(info30.status).toBe("por_vencer");
    expect(info30.daysRemaining).toBe(30);
    expect(isDocumentExpiringSoon("2026-11-04", { referenceDate: refDate })).toBe(true);
    expect(isDocumentExpired("2026-11-04", { referenceDate: refDate })).toBe(false);
  });

  it("detecta 31 días como 'ok' (vigente)", () => {
    // ref: 2026-10-05 + 31 días = 2026-11-05
    const info31 = getDocumentExpiryInfo("2026-11-05", { referenceDate: refDate });
    expect(info31.status).toBe("ok");
    expect(info31.daysRemaining).toBe(31);
    expect(info31.label).toBe("Vigente");
    expect(isDocumentExpiringSoon("2026-11-05", { referenceDate: refDate })).toBe(false);
  });

  it("detecta documento vencido hoy (0 días restantes)", () => {
    const infoToday = getDocumentExpiryInfo("2026-10-05", { referenceDate: refDate });
    expect(infoToday.status).toBe("por_vencer");
    expect(infoToday.daysRemaining).toBe(0);
    expect(infoToday.label).toBe("Vence hoy");
    expect(isDocumentExpiringSoon("2026-10-05", { referenceDate: refDate })).toBe(true);
    expect(isDocumentExpired("2026-10-05", { referenceDate: refDate })).toBe(false);
  });

  it("detecta documento que vence mañana (1 día restante)", () => {
    const infoTomorrow = getDocumentExpiryInfo("2026-10-06", { referenceDate: refDate });
    expect(infoTomorrow.status).toBe("por_vencer");
    expect(infoTomorrow.daysRemaining).toBe(1);
    expect(infoTomorrow.label).toBe("Vence mañana");
  });

  it("detecta documento ya vencido (días negativos)", () => {
    // ref: 2026-10-05; fecha: 2026-10-04 (ayer)
    const infoPast = getDocumentExpiryInfo("2026-10-04", { referenceDate: refDate });
    expect(infoPast.status).toBe("vencido");
    expect(infoPast.daysRemaining).toBe(-1);
    expect(infoPast.label).toBe("Vencido hace 1 día");
    expect(isDocumentExpired("2026-10-04", { referenceDate: refDate })).toBe(true);
    expect(isDocumentExpiringSoon("2026-10-04", { referenceDate: refDate })).toBe(false);

    // fecha: 2026-09-25 (-10 días)
    const infoPast10 = getDocumentExpiryInfo("2026-09-25", { referenceDate: refDate });
    expect(infoPast10.status).toBe("vencido");
    expect(infoPast10.daysRemaining).toBe(-10);
    expect(infoPast10.label).toBe("Vencido hace 10 días");
  });
});
