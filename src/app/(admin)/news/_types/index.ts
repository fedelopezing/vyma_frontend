import { z } from "zod";
import { NewsCategory, NewsStatus } from "@/@core/types/news.types";

export const NewsSchema = z
  .object({
    tituloEs: z
      .string()
      .min(1, "El título en español es obligatorio")
      .max(255, "Máximo 255 caracteres"),
    resumenEs: z.string().min(1, "El resumen en español es obligatorio"),
    contenidoEs: z.string().min(1, "El contenido en español es obligatorio"),
    imagenPortada: z
      .string()
      .url("Debe ser una URL de imagen válida")
      .min(1, "La imagen de portada es obligatoria"),
    categoria: z.nativeEnum(NewsCategory),
    estado: z.nativeEnum(NewsStatus),
    tituloEn: z.string().max(255).optional().nullable(),
    resumenEn: z.string().optional().nullable(),
    contenidoEn: z.string().optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.estado === NewsStatus.PUBLICADO) {
      if (!data.tituloEn || data.tituloEn.trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Requerido al publicar",
          path: ["tituloEn"],
        });
      }
      if (!data.resumenEn || data.resumenEn.trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Requerido al publicar",
          path: ["resumenEn"],
        });
      }
      if (!data.contenidoEn || data.contenidoEn.trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Requerido al publicar",
          path: ["contenidoEn"],
        });
      }
    }
  });

export type NewsFormData = z.infer<typeof NewsSchema>;
