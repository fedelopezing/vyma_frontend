import { describe, it, expect } from "vitest";
import { formatFileSize, isImageMime, getFileKindLabel } from "./file-format";

describe("file-format", () => {
  describe("formatFileSize", () => {
    it("retorna '—' para null o undefined", () => {
      expect(formatFileSize(null)).toBe("—");
      expect(formatFileSize(undefined)).toBe("—");
    });

    it("retorna '0 B' para 0 bytes", () => {
      expect(formatFileSize(0)).toBe("0 B");
    });

    it("formatea bytes correctamente", () => {
      expect(formatFileSize(500)).toBe("500 B");
      expect(formatFileSize(1024)).toBe("1 KB");
      expect(formatFileSize(1536)).toBe("1.5 KB");
      // 4.9 MB aprox: 4.9 * 1024 * 1024 = 5138022.4 -> round to 5138022
      expect(formatFileSize(5138022)).toBe("4.9 MB");
      expect(formatFileSize(5 * 1024 * 1024)).toBe("5 MB");
    });
  });

  describe("isImageMime", () => {
    it("detecta imágenes jpg y png", () => {
      expect(isImageMime("image/jpeg")).toBe(true);
      expect(isImageMime("image/jpg")).toBe(true);
      expect(isImageMime("image/png")).toBe(true);
      expect(isImageMime("IMAGE/PNG")).toBe(true);
    });

    it("retorna false para PDFs, otros tipos o nulos", () => {
      expect(isImageMime("application/pdf")).toBe(false);
      expect(isImageMime("text/plain")).toBe(false);
      expect(isImageMime(null)).toBe(false);
      expect(isImageMime(undefined)).toBe(false);
    });
  });

  describe("getFileKindLabel", () => {
    it("devuelve la etiqueta adecuada según el MIME", () => {
      expect(getFileKindLabel("application/pdf")).toBe("PDF");
      expect(getFileKindLabel("image/jpeg")).toBe("JPG");
      expect(getFileKindLabel("image/png")).toBe("PNG");
      expect(getFileKindLabel("application/zip")).toBe("Archivo");
      expect(getFileKindLabel(null)).toBe("Archivo");
    });
  });
});
