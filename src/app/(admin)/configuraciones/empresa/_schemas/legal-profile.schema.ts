import { z } from "zod";
import { isValidRuc } from "../_lib/validate-ruc";

/**
 * Esquema de validación para la creación de la Ficha Fiscal / Perfil Legal del Tenant.
 * Fuente: Swagger POST /tenant-config/legal-profile (CreateLegalProfileDto)
 */
export const CreateLegalProfileSchema = z.object({
  companyType: z.enum(["FISICA", "JURIDICA"], {
    required_error: "El tipo de empresa es obligatorio",
  }),
  legalName: z
    .string({ required_error: "La razón social es obligatoria" })
    .min(1, "La razón social es obligatoria")
    .max(200, "La razón social no puede superar 200 caracteres")
    .trim(),
  tradeName: z
    .string()
    .max(200, "El nombre de fantasía no puede superar 200 caracteres")
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((val) => (val ? val : undefined)),
  taxId: z
    .string({ required_error: "El RUC es obligatorio" })
    .trim()
    .regex(/^\d{6,8}-\d$/, "El RUC debe tener formato XXXXXXXX-D (ej: 80000013-7)")
    .refine(isValidRuc, {
      message: "El dígito verificador del RUC no es válido según el Módulo 11 de la DNIT",
    }),
  country: z
    .string()
    .min(2, "El código de país debe tener al menos 2 caracteres")
    .max(3, "El código de país no puede superar 3 caracteres")
    .default("PY"),
  cadastralAccount: z
    .string()
    .max(100, "La cuenta catastral no puede superar 100 caracteres")
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((val) => (val ? val : undefined)),
  propertyNumber: z
    .string()
    .max(100, "El número de padrón no puede superar 100 caracteres")
    .trim()
    .optional()
    .or(z.literal(""))
    .transform((val) => (val ? val : undefined)),
});

/**
 * Esquema de validación para la actualización del Perfil Legal.
 * Todos los campos son opcionales según UpdateLegalProfileDto = PartialType(CreateLegalProfileDto).
 */
export const UpdateLegalProfileSchema = CreateLegalProfileSchema.partial();

export type CreateLegalProfileFormData = z.infer<typeof CreateLegalProfileSchema>;
export type UpdateLegalProfileFormData = z.infer<typeof UpdateLegalProfileSchema>;
