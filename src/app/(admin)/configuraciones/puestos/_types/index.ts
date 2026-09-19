import { z } from "zod";

/**
 * Esquema de validación para la creación de un cargo o puesto laboral.
 * Fuente: Swagger CreatePositionDto
 */
export const CreatePositionSchema = z.object({
  name: z
    .string({ required_error: "El nombre del cargo es obligatorio" })
    .min(1, "El nombre del cargo es obligatorio")
    .max(100, "El nombre no puede superar los 100 caracteres")
    .trim(),
  description: z
    .string()
    .max(255, "La descripción no puede superar los 255 caracteres")
    .trim()
    .optional()
    .or(z.literal("")),
});

/**
 * Esquema de validación para la actualización de un cargo existente.
 * Fuente: Swagger UpdatePositionDto
 */
export const UpdatePositionSchema = CreatePositionSchema.extend({
  isActive: z.boolean().optional(),
}).partial();

export type CreatePositionFormData = z.infer<typeof CreatePositionSchema>;
export type UpdatePositionFormData = z.infer<typeof UpdatePositionSchema>;
