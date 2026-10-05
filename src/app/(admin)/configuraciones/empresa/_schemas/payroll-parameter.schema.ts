import { z } from "zod";

const PARAMETER_TYPES = [
  "SMLV",
  "TASA_IPS_OBRERO",
  "TASA_IPS_PATRONAL",
  "LIMITE_HORAS_DIURNA",
  "LIMITE_HORAS_NOCTURNA",
  "LIMITE_HORAS_MIXTA",
] as const;

/**
 * Esquema de validación para la creación de una nueva vigencia de Parámetro de Nómina.
 * Fuente: Swagger POST /tenant-config/payroll-parameters
 */
export const CreatePayrollParameterSchema = z
  .object({
    parameterType: z.enum(PARAMETER_TYPES, {
      required_error: "El tipo de parámetro es obligatorio",
    }),
    value: z.coerce
      .number({
        required_error: "El valor es obligatorio",
        invalid_type_error: "El valor debe ser numérico",
      })
      .min(0, "El valor no puede ser negativo"),
    currency: z.string().trim().default("PYG"),
    effectiveDate: z
      .string({ required_error: "La fecha de vigencia es obligatoria" })
      .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha de vigencia debe tener formato YYYY-MM-DD"),
    description: z
      .string()
      .max(255, "La descripción no puede superar 255 caracteres")
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
  })
  .refine(
    (data) => {
      // Las tasas obrero y patronal de IPS representan porcentajes (0 - 100)
      if (
        data.parameterType === "TASA_IPS_OBRERO" ||
        data.parameterType === "TASA_IPS_PATRONAL"
      ) {
        return data.value >= 0 && data.value <= 100;
      }
      return true;
    },
    {
      message: "Las tasas IPS deben ser un porcentaje entre 0 y 100",
      path: ["value"],
    },
  );

export type CreatePayrollParameterFormData = z.infer<
  typeof CreatePayrollParameterSchema
>;
