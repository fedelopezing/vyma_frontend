import { z } from "zod";
import type { IpsRiskCategory } from "@/@core";

const RISK_CATEGORIES = ["MINIMO", "BAJO", "MEDIO", "ALTO", "MUY_ALTO"] as const;

/**
 * Esquema de validación para el Registro Patronal (IPS / MTESS).
 * Fuente: Swagger POST/PUT /tenant-config/employer-registrations
 */
export const CreateEmployerRegistrationSchema = z
  .object({
    ipsEmployerNumber: z
      .string()
      .max(50, "El número patronal IPS no puede superar 50 caracteres")
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    mtessReopNumber: z
      .string()
      .max(50, "El número REOP MTESS no puede superar 50 caracteres")
      .trim()
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? val : undefined)),
    riskCategory: z
      .enum(RISK_CATEGORIES)
      .optional()
      .or(z.literal(""))
      .transform((val) => (val ? (val as IpsRiskCategory) : undefined)),
  })
  .refine(
    (data) => Boolean(data.ipsEmployerNumber || data.mtessReopNumber || data.riskCategory),
    {
      message: "Debe ingresar al menos un dato del registro patronal (IPS, MTESS o Categoría de Riesgo)",
      path: ["ipsEmployerNumber"],
    },
  );

export const UpdateEmployerRegistrationSchema = CreateEmployerRegistrationSchema;

export type CreateEmployerRegistrationFormData = z.infer<
  typeof CreateEmployerRegistrationSchema
>;
export type UpdateEmployerRegistrationFormData = z.infer<
  typeof UpdateEmployerRegistrationSchema
>;
