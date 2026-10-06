import { describe, it, expect } from "vitest";
import {
  CreateLegalProfileSchema,
  UpdateLegalProfileSchema,
  CreateLegalRepresentativeSchema,
  UpdateLegalRepresentativeSchema,
  CreateEmployerRegistrationSchema,
  CreatePayrollParameterSchema,
  CreateLegalDocumentSchema,
  UpdateLegalDocumentSchema,
  LegalDocumentAttachmentSchema,
} from "./index";

describe("Tenant Config Zod Schemas", () => {
  describe("LegalProfileSchema", () => {
    it("valida exitosamente un perfil legal con RUC paraguayo válido", () => {
      const valid = {
        companyType: "JURIDICA",
        legalName: "Vyma Tech S.A.",
        tradeName: "Vyma",
        taxId: "80000013-7",
        country: "PY",
      };
      const result = CreateLegalProfileSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.taxId).toBe("80000013-7");
      }
    });

    it("falla si el dígito verificador del RUC es incorrecto", () => {
      const invalid = {
        companyType: "JURIDICA",
        legalName: "Vyma Tech S.A.",
        taxId: "80123456-9", // DV esperado es 5
      };
      const result = CreateLegalProfileSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        const errorMsg = result.error.errors[0]?.message;
        expect(errorMsg).toContain("dígito verificador");
      }
    });

    it("permite actualizar campos parciales con UpdateLegalProfileSchema", () => {
      const partialData = {
        tradeName: "Nuevo Nombre Fantasía",
      };
      const result = UpdateLegalProfileSchema.safeParse(partialData);
      expect(result.success).toBe(true);

      const emptyUpdate = {};
      expect(UpdateLegalProfileSchema.safeParse(emptyUpdate).success).toBe(true);
    });
  });

  describe("LegalRepresentativeSchema", () => {
    it("valida exitosamente cuando powerEndDate es mayor o igual a powerStartDate", () => {
      const valid = {
        personType: "FISICA",
        documentType: "CI",
        documentNumber: "4500100",
        firstNames: "Juan",
        lastNames: "Pérez",
        email: "juan.perez@vyma.com",
        powerStartDate: "2026-01-01",
        powerEndDate: "2026-12-31",
      };
      const result = CreateLegalRepresentativeSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it("falla si powerEndDate es anterior a powerStartDate", () => {
      const invalid = {
        personType: "FISICA",
        documentType: "CI",
        documentNumber: "4500100",
        firstNames: "Juan",
        lastNames: "Pérez",
        powerStartDate: "2026-10-01",
        powerEndDate: "2026-09-01",
      };
      const result = CreateLegalRepresentativeSchema.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toContain(
          "fecha de fin de poder no puede ser anterior",
        );
      }
    });

    it("permite representantes sin fecha de fin (poder por tiempo indefinido)", () => {
      const validIndefinite = {
        personType: "FISICA",
        documentType: "CI",
        documentNumber: "4500100",
        firstNames: "Juan",
        lastNames: "Pérez",
        powerStartDate: "2026-01-01",
      };
      const result = CreateLegalRepresentativeSchema.safeParse(validIndefinite);
      expect(result.success).toBe(true);
    });

    it("permite actualizar parcialmente con UpdateLegalRepresentativeSchema", () => {
      const partialUpdate = {
        phone: "0981123456",
      };
      const result = UpdateLegalRepresentativeSchema.safeParse(partialUpdate);
      expect(result.success).toBe(true);
    });
  });

  describe("EmployerRegistrationSchema", () => {
    it("falla si no se proporciona ningún dato patronal", () => {
      const empty = {};
      const result = CreateEmployerRegistrationSchema.safeParse(empty);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toContain(
          "Debe ingresar al menos un dato",
        );
      }
    });

    it("valida si se provee al menos uno de los tres campos requeridos", () => {
      expect(
        CreateEmployerRegistrationSchema.safeParse({
          ipsEmployerNumber: "12345678",
        }).success,
      ).toBe(true);

      expect(
        CreateEmployerRegistrationSchema.safeParse({
          riskCategory: "MEDIO",
        }).success,
      ).toBe(true);
    });
  });

  describe("PayrollParameterSchema", () => {
    it("valida correctamente un SMLV", () => {
      const smlv = {
        parameterType: "SMLV",
        value: 3044000,
        currency: "PYG",
        effectiveDate: "2026-10-01",
        description: "Reajuste salarial",
      };
      const result = CreatePayrollParameterSchema.safeParse(smlv);
      expect(result.success).toBe(true);
    });

    it("valida tasas IPS en rango porcentual de 0 a 100", () => {
      const tasaOk = {
        parameterType: "TASA_IPS_OBRERO",
        value: 9.5,
        effectiveDate: "2026-10-01",
      };
      expect(CreatePayrollParameterSchema.safeParse(tasaOk).success).toBe(true);

      const tasaInvalida = {
        parameterType: "TASA_IPS_OBRERO",
        value: 120, // fuera de rango
        effectiveDate: "2026-10-01",
      };
      const result = CreatePayrollParameterSchema.safeParse(tasaInvalida);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toContain(
          "Las tasas IPS deben ser un porcentaje entre 0 y 100",
        );
      }
    });

    it("rechaza valores negativos", () => {
      const negativo = {
        parameterType: "SMLV",
        value: -100,
        effectiveDate: "2026-10-01",
      };
      expect(CreatePayrollParameterSchema.safeParse(negativo).success).toBe(false);
    });

    it("valida correctamente parámetros con valueType explícito", () => {
      // DAYS: requiere número entero
      const diasOk = {
        parameterType: "SMLV",
        valueType: "DAYS",
        value: 30,
        effectiveDate: "2026-10-01",
      };
      expect(CreatePayrollParameterSchema.safeParse(diasOk).success).toBe(true);

      const diasDecimal = {
        parameterType: "SMLV",
        valueType: "DAYS",
        value: 30.5,
        effectiveDate: "2026-10-01",
      };
      const resultDias = CreatePayrollParameterSchema.safeParse(diasDecimal);
      expect(resultDias.success).toBe(false);
      if (!resultDias.success) {
        expect(resultDias.error.errors[0]?.message).toContain("entero positivo");
      }

      // HOURS: rango 0 a 24
      const horasOk = {
        parameterType: "LIMITE_HORAS_DIURNA",
        valueType: "HOURS",
        value: 8.5,
        effectiveDate: "2026-10-01",
      };
      expect(CreatePayrollParameterSchema.safeParse(horasOk).success).toBe(true);

      const horasExcedidas = {
        parameterType: "LIMITE_HORAS_DIURNA",
        valueType: "HOURS",
        value: 25,
        effectiveDate: "2026-10-01",
      };
      expect(CreatePayrollParameterSchema.safeParse(horasExcedidas).success).toBe(false);

      // PERCENTAGE: rango 0 a 100
      const porcentajeOk = {
        parameterType: "TASA_IPS_OBRERO",
        valueType: "PERCENTAGE",
        value: 16.5,
        effectiveDate: "2026-10-01",
      };
      expect(CreatePayrollParameterSchema.safeParse(porcentajeOk).success).toBe(true);
    });
  });

  describe("LegalDocumentSchema", () => {
    it("exige issueDate para DECLARACION_RENTA_101", () => {
      const form101SinFecha = {
        documentType: "DECLARACION_RENTA_101",
        referenceNumber: "FORM-101-2025",
      };
      const result = CreateLegalDocumentSchema.safeParse(form101SinFecha);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toContain(
          "fecha de expedición/presentación es obligatoria",
        );
      }

      const form101ConFecha = {
        documentType: "DECLARACION_RENTA_101",
        referenceNumber: "FORM-101-2025",
        issueDate: "2026-04-30",
      };
      expect(CreateLegalDocumentSchema.safeParse(form101ConFecha).success).toBe(true);
    });

    it("rechaza expiryDate anterior a issueDate en documentos con vencimiento", () => {
      const fechaInvalida = {
        documentType: "CONSTANCIA_SET",
        issueDate: "2026-10-01",
        expiryDate: "2026-09-01",
      };
      const result = CreateLegalDocumentSchema.safeParse(fechaInvalida);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0]?.message).toContain(
          "fecha de vencimiento no puede ser anterior",
        );
      }
    });

    it("permite fecha locked '9999-12-31' aun con issueDate configurada", () => {
      const lockedDoc = {
        documentType: "CEDULA_TRIBUTARIA",
        issueDate: "2026-01-01",
        expiryDate: "9999-12-31",
      };
      expect(CreateLegalDocumentSchema.safeParse(lockedDoc).success).toBe(true);
    });

    it("permite actualizar parcialmente con UpdateLegalDocumentSchema incluyendo removeFile", () => {
      const partialDoc = {
        notes: "Actualización de observaciones notariales",
        removeFile: true,
      };
      expect(UpdateLegalDocumentSchema.safeParse(partialDoc).success).toBe(true);

      const partialDocString = {
        removeFile: "true",
      };
      const parsed = UpdateLegalDocumentSchema.safeParse(partialDocString);
      expect(parsed.success).toBe(true);
      if (parsed.success) {
        expect(parsed.data.removeFile).toBe(true);
      }
    });

    describe("LegalDocumentAttachmentSchema", () => {
      it("permite null o undefined", () => {
        expect(LegalDocumentAttachmentSchema.safeParse(null).success).toBe(true);
        expect(LegalDocumentAttachmentSchema.safeParse(undefined).success).toBe(true);
      });

      it("valida archivo PDF dentro del límite", () => {
        const file = new File(["test-content"], "test.pdf", {
          type: "application/pdf",
        });
        expect(LegalDocumentAttachmentSchema.safeParse(file).success).toBe(true);
      });

      it("rechaza archivo con tamaño 0", () => {
        const emptyFile = new File([], "vacio.pdf", {
          type: "application/pdf",
        });
        const res = LegalDocumentAttachmentSchema.safeParse(emptyFile);
        expect(res.success).toBe(false);
      });

      it("rechaza archivo con tipo MIME no admitido", () => {
        const invalidFile = new File(["docx"], "test.docx", {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        });
        const res = LegalDocumentAttachmentSchema.safeParse(invalidFile);
        expect(res.success).toBe(false);
      });
    });
  });
});
