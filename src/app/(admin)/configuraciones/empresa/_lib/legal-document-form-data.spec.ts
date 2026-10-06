import { describe, it, expect } from "vitest";
import { buildLegalDocumentFormData } from "./legal-document-form-data";

describe("legal-document-form-data", () => {
  it("omite campos undefined, null o cadenas vacías", () => {
    const data = {
      documentType: "CEDULA_TRIBUTARIA",
      referenceNumber: "",
      notes: null,
      issueDate: undefined,
      description: "Documento legal",
    };

    const formData = buildLegalDocumentFormData(data);

    expect(formData.get("documentType")).toBe("CEDULA_TRIBUTARIA");
    expect(formData.get("description")).toBe("Documento legal");
    expect(formData.has("referenceNumber")).toBe(false);
    expect(formData.has("notes")).toBe(false);
    expect(formData.has("issueDate")).toBe(false);
  });

  it("adjunta el archivo cuando se proporciona", () => {
    const fakeFile = new File(["contenido"], "documento.pdf", {
      type: "application/pdf",
    });

    const formData = buildLegalDocumentFormData(
      { documentType: "CONSTANCIA_SET" },
      { file: fakeFile },
    );

    expect(formData.has("file")).toBe(true);
    const fileInForm = formData.get("file") as File;
    expect(fileInForm.name).toBe("documento.pdf");
    expect(formData.has("removeFile")).toBe(false);
  });

  it("agrega removeFile='true' si removeFile es true y no hay archivo nuevo", () => {
    const formData = buildLegalDocumentFormData(
      { referenceNumber: "REF-001" },
      { removeFile: true },
    );

    expect(formData.get("removeFile")).toBe("true");
    expect(formData.has("file")).toBe(false);
  });

  it("no envía removeFile si hay un archivo nuevo, aunque removeFile sea true", () => {
    const fakeFile = new File(["imagen"], "nueva.png", {
      type: "image/png",
    });

    const formData = buildLegalDocumentFormData(
      { referenceNumber: "REF-002" },
      { file: fakeFile, removeFile: true },
    );

    expect(formData.has("file")).toBe(true);
    expect(formData.has("removeFile")).toBe(false);
  });
});
