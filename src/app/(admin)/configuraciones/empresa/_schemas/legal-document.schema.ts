import { z } from "zod";
import {
  ALLOWED_MIME_TYPES,
  type AllowedMimeType,
  MAX_FILE_SIZE_BYTES,
} from "../_lib/file-validation";

const DOCUMENT_TYPES = [
  "CEDULA_TRIBUTARIA",
  "CONSTANCIA_SET",
  "DECLARACION_RENTA_101",
] as const;

/**
 * Esquema de validación para el archivo adjunto de un documento legal.
 */
export const LegalDocumentAttachmentSchema = z
  .custom<File | Blob | null | undefined>((val) => {
    if (val === null || val === undefined) return true;
    return typeof Blob !== "undefined" && val instanceof Blob;
  }, "Archivo inválido")
  .optional()
  .nullable()
  .refine(
    (file) => {
      if (!file) return true;
      return file.size > 0;
    },
    { message: "El archivo está vacío" }
  )
  .refine(
    (file) => {
      if (!file) return true;
      return file.size <= MAX_FILE_SIZE_BYTES;
    },
    { message: "El archivo supera los 5 MB" }
  )
  .refine(
    (file) => {
      if (!file) return true;
      return ALLOWED_MIME_TYPES.includes(file.type as AllowedMimeType);
    },
    { message: "Formato no permitido (solo PDF, JPG o PNG)" }
  );

/**
 * Esquema de validación para registrar un Documento Legal del Tenant.
 * Fuente: Swagger POST /tenant-config/legal-documents
 */
export const CreateLegalDocumentSchema = z
  .object({
    documentType: z.enum(DOCUMENT_TYPES, {
      required_error: "El tipo de documento es obligatorio",
    }),
    referenceNumber: z
      .string()
      .max(100, "El número de referencia no puede superar 100 caracteres")
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    issueDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha de emisión debe tener formato YYYY-MM-DD")
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    expiryDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha de vencimiento debe tener formato YYYY-MM-DD")
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    notes: z
      .string()
      .max(500, "Las notas no pueden superar 500 caracteres")
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
  })
  .refine(
    (data) => {
      // Declaración de Renta 101 requiere fecha de emisión obligatoria
      if (data.documentType === "DECLARACION_RENTA_101") {
        return Boolean(data.issueDate);
      }
      return true;
    },
    {
      message:
        "La fecha de expedición/presentación es obligatoria para la Declaración de Renta (Formulario 101)",
      path: ["issueDate"],
    },
  )
  .refine(
    (data) => {
      // Si ambas fechas existen y no es locked (9999-12-31), vencimiento no puede ser menor a expedición
      if (
        data.issueDate &&
        data.expiryDate &&
        data.expiryDate !== "9999-12-31"
      ) {
        return data.expiryDate >= data.issueDate;
      }
      return true;
    },
    {
      message: "La fecha de vencimiento no puede ser anterior a la de emisión",
      path: ["expiryDate"],
    },
  );

/**
 * Esquema de validación para actualizar un Documento Legal del Tenant.
 * Fuente: Swagger PATCH /tenant-config/legal-documents/:id
 */
export const UpdateLegalDocumentSchema = z
  .object({
    referenceNumber: z
      .string()
      .max(100, "El número de referencia no puede superar 100 caracteres")
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    issueDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha de emisión debe tener formato YYYY-MM-DD")
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    expiryDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha de vencimiento debe tener formato YYYY-MM-DD")
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    notes: z
      .string()
      .max(500, "Las notas no pueden superar 500 caracteres")
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    removeFile: z
      .union([z.boolean(), z.string().transform((v) => v === "true")])
      .optional(),
  })
  .refine(
    (data) => {
      if (
        data.issueDate &&
        data.expiryDate &&
        data.expiryDate !== "9999-12-31"
      ) {
        return data.expiryDate >= data.issueDate;
      }
      return true;
    },
    {
      message: "La fecha de vencimiento no puede ser anterior a la de emisión",
      path: ["expiryDate"],
    },
  );

export type CreateLegalDocumentFormData = z.infer<
  typeof CreateLegalDocumentSchema
>;
export type UpdateLegalDocumentFormData = z.infer<
  typeof UpdateLegalDocumentSchema
>;

