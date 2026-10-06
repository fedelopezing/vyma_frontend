import { describe, it, expect } from "vitest";
import {
  validateAttachment,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
} from "./file-validation";

describe("file-validation", () => {
  it("permite null o undefined (archivo opcional)", () => {
    expect(validateAttachment(null)).toEqual({ isValid: true });
    expect(validateAttachment(undefined)).toEqual({ isValid: true });
  });

  it("permite archivos PDF, JPEG y PNG válidos menores a 5 MB", () => {
    for (const mime of ALLOWED_MIME_TYPES) {
      const result = validateAttachment({
        type: mime,
        size: 1024 * 100, // 100 KB
      });
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    }
  });

  it("permite un archivo en el límite exacto de 5 MB", () => {
    const result = validateAttachment({
      type: "application/pdf",
      size: MAX_FILE_SIZE_BYTES,
    });
    expect(result.isValid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it("falla si el archivo excede los 5 MB por 1 byte", () => {
    const result = validateAttachment({
      type: "application/pdf",
      size: MAX_FILE_SIZE_BYTES + 1,
    });
    expect(result.isValid).toBe(false);
    expect(result.error).toBe("El archivo supera los 5 MB");
  });

  it("falla si el archivo está vacío (0 bytes)", () => {
    const result = validateAttachment({
      type: "image/png",
      size: 0,
    });
    expect(result.isValid).toBe(false);
    expect(result.error).toBe("El archivo está vacío");
  });

  it("falla si el tipo MIME no está permitido (ej: word, gif, json)", () => {
    const invalidMimes = [
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/gif",
      "application/json",
      "text/plain",
    ];

    for (const mime of invalidMimes) {
      const result = validateAttachment({
        type: mime,
        size: 1024,
      });
      expect(result.isValid).toBe(false);
      expect(result.error).toBe("Formato no permitido (solo PDF, JPG o PNG)");
    }
  });
});
