import { z } from "zod";

export const CreateServiceSchema = z.object({
  name: z.string().min(1, "El nombre del servicio es obligatorio").trim(),
  description: z.string().min(1, "La descripción es obligatoria").trim(),
  durationMinutes: z.coerce
    .number({ invalid_type_error: "La duración debe ser un número" })
    .int("Debe ser un número entero")
    .positive("La duración debe ser mayor a 0 minutos"),
  price: z.coerce
    .number({ invalid_type_error: "El precio debe ser un número" })
    .nonnegative("El precio no puede ser negativo"),
  requiredPositionIds: z
    .array(z.number().int().positive())
    .optional()
    .nullable(),
});

export const UpdateServiceSchema = CreateServiceSchema.extend({
  isActive: z.boolean().optional(),
}).partial();

export type CreateServiceFormData = z.infer<typeof CreateServiceSchema>;
export type UpdateServiceFormData = z.infer<typeof UpdateServiceSchema>;
