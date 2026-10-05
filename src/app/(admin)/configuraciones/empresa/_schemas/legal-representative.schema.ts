import { z } from "zod";
import type { Gender, MaritalStatus } from "@/@core";

const GENDERS = ["M", "F", "NO_BINARIO"] as const;
const MARITAL_STATUSES = [
  "SOLTERO",
  "CASADO",
  "DIVORCIADO",
  "VIUDO",
  "UNION_DE_HECHO",
] as const;

/**
 * Esquema de validación para la creación de un Representante Legal (1-a-N).
 * Fuente: Swagger POST /tenant-config/legal-representatives
 */
export const CreateLegalRepresentativeSchema = z
  .object({
    personType: z.enum(["FISICA", "JURIDICA"], {
      required_error: "El tipo de persona es obligatorio",
    }),
    documentType: z.enum(["CI", "PASAPORTE"], {
      required_error: "El tipo de documento es obligatorio",
    }),
    documentNumber: z
      .string({ required_error: "El número de documento es obligatorio" })
      .min(1, "El número de documento es obligatorio")
      .max(50, "El número de documento no puede superar 50 caracteres")
      .trim(),
    firstNames: z
      .string({ required_error: "Los nombres son obligatorios" })
      .min(1, "Los nombres son obligatorios")
      .max(100, "Los nombres no pueden superar 100 caracteres")
      .trim(),
    lastNames: z
      .string({ required_error: "Los apellidos son obligatorios" })
      .min(1, "Los apellidos son obligatorios")
      .max(100, "Los apellidos no pueden superar 100 caracteres")
      .trim(),
    nationality: z
      .string()
      .max(3, "La nacionalidad no puede superar 3 caracteres")
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    gender: z
      .enum(GENDERS)
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? (val as Gender) : undefined)),
    maritalStatus: z
      .enum(MARITAL_STATUSES)
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? (val as MaritalStatus) : undefined)),
    profession: z
      .string()
      .max(100, "La profesión no puede superar 100 caracteres")
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    email: z
      .string()
      .email("Correo electrónico inválido")
      .max(200, "El correo no puede superar 200 caracteres")
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    phone: z
      .string()
      .max(20, "El teléfono no puede superar 20 caracteres")
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    powerStartDate: z
      .string({ required_error: "La fecha de inicio de poder es obligatoria" })
      .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha de inicio debe tener formato YYYY-MM-DD"),
    powerEndDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha de fin debe tener formato YYYY-MM-DD")
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
  })
  .refine(
    (data) => {
      if (!data.powerEndDate || !data.powerStartDate) return true;
      return data.powerEndDate >= data.powerStartDate;
    },
    {
      message: "La fecha de fin de poder no puede ser anterior a la de inicio",
      path: ["powerEndDate"],
    },
  );

/**
 * Esquema de validación para la actualización de un Representante Legal.
 */
export const UpdateLegalRepresentativeSchema = z
  .object({
    personType: z.enum(["FISICA", "JURIDICA"]).optional(),
    documentType: z.enum(["CI", "PASAPORTE"]).optional(),
    documentNumber: z.string().min(1).max(50).trim().optional(),
    firstNames: z.string().min(1).max(100).trim().optional(),
    lastNames: z.string().min(1).max(100).trim().optional(),
    nationality: z
      .string()
      .max(3)
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    gender: z
      .enum(GENDERS)
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? (val as Gender) : undefined)),
    maritalStatus: z
      .enum(MARITAL_STATUSES)
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? (val as MaritalStatus) : undefined)),
    profession: z
      .string()
      .max(100)
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    email: z
      .string()
      .email("Correo electrónico inválido")
      .max(200)
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    phone: z
      .string()
      .max(20)
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    powerStartDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato YYYY-MM-DD")
      .optional(),
    powerEndDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato YYYY-MM-DD")
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
  })
  .refine(
    (data) => {
      if (!data.powerEndDate || !data.powerStartDate) return true;
      return data.powerEndDate >= data.powerStartDate;
    },
    {
      message: "La fecha de fin de poder no puede ser anterior a la de inicio",
      path: ["powerEndDate"],
    },
  );

export type CreateLegalRepresentativeFormData = z.infer<
  typeof CreateLegalRepresentativeSchema
>;
export type UpdateLegalRepresentativeFormData = z.infer<
  typeof UpdateLegalRepresentativeSchema
>;
