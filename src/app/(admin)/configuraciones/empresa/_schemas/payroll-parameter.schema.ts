import { z } from "zod";
import { PARAMETER_VALUE_TYPES } from "@/@core";
import { getDefaultValueTypeForParameter } from "../_lib/payroll-value-format";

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
 * Fuente: Swagger POST /tenant-config/payroll-parameters (RFC-028 v3 / RFC-029 Capa 10)
 */
export const CreatePayrollParameterSchema = z
  .object({
    parameterType: z.enum(PARAMETER_TYPES, {
      required_error: "El tipo de parámetro es obligatorio",
    }),
    valueType: z.enum(PARAMETER_VALUE_TYPES).optional(),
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
  .superRefine((data, ctx) => {
    const effectiveValueType =
      data.valueType || getDefaultValueTypeForParameter(data.parameterType);

    // Validación según el tipo de valor
    if (effectiveValueType === "PERCENTAGE") {
      if (data.value < 0 || data.value > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Las tasas IPS deben ser un porcentaje entre 0 y 100",
          path: ["value"],
        });
      }
    } else if (effectiveValueType === "DAYS") {
      if (!Number.isInteger(data.value) || data.value < 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "El número de días debe ser un entero positivo o cero",
          path: ["value"],
        });
      }
    } else if (effectiveValueType === "HOURS") {
      if (data.value < 0 || data.value > 24) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Las horas deben estar en el rango de 0 a 24",
          path: ["value"],
        });
      }
    }

    // Regla retrocompatible para tasas IPS por tipo de parámetro
    if (
      (data.parameterType === "TASA_IPS_OBRERO" ||
        data.parameterType === "TASA_IPS_PATRONAL") &&
      effectiveValueType !== "PERCENTAGE"
    ) {
      if (data.value < 0 || data.value > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Las tasas IPS deben ser un porcentaje entre 0 y 100",
          path: ["value"],
        });
      }
    }
  });

export type CreatePayrollParameterFormData = z.infer<
  typeof CreatePayrollParameterSchema
>;
