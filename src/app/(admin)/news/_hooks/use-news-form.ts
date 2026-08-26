"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";

import { NewsSchema, type NewsFormData } from "../_types";
import { createNews } from "../_actions/create-news";
import { updateNews } from "../_actions/update-news";
import { uploadMedia } from "../_actions/upload-media";
import {
  DEFAULT_NEWS_FORM_VALUES,
  MAX_NEWS_IMAGE_SIZE_BYTES,
  MAX_NEWS_IMAGE_SIZE_MB,
} from "../_lib/constants";

export interface UseNewsFormProps {
  initialData?: NewsFormData & { id?: string };
}

export function useNewsForm({ initialData }: UseNewsFormProps = {}) {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const isEditMode = Boolean(initialData?.id);

  const form = useForm<NewsFormData>({
    resolver: zodResolver(NewsSchema),
    defaultValues: initialData || DEFAULT_NEWS_FORM_VALUES,
  });

  const handleSubmit = form.handleSubmit(async (data: NewsFormData) => {
    try {
      const result = initialData?.id
        ? await updateNews(initialData.id, data)
        : await createNews(data);

      if (!result.success) {
        toast.error(result.error || "Hubo un error al guardar la noticia");
        return;
      }

      toast.success(
        isEditMode ? "Noticia actualizada correctamente" : "Noticia creada correctamente",
      );
      router.push("/news");
    } catch {
      toast.error("Ocurrió un error inesperado al procesar la solicitud.");
    }
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_NEWS_IMAGE_SIZE_BYTES) {
      toast.error(`La imagen no debe superar los ${MAX_NEWS_IMAGE_SIZE_MB} MB`);
      e.target.value = "";
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "news");

      const result = await uploadMedia(formData);

      if (result.success && result.url) {
        form.setValue("imagenPortada", result.url, { shouldValidate: true });
        toast.success("Imagen subida correctamente");
      } else {
        toast.error(result.error || "Error al subir la imagen");
      }
    } catch {
      toast.error("Error al comunicarse con el servidor para subir la imagen");
    } finally {
      e.target.value = "";
      setIsUploading(false);
    }
  };

  const handleRemoveImage = () => {
    form.setValue("imagenPortada", "", { shouldValidate: true });
  };

  const handleCancel = () => {
    router.back();
  };

  return {
    form,
    isEditMode,
    isUploading,
    isSubmitting: form.formState.isSubmitting,
    handleSubmit,
    handleImageUpload,
    handleRemoveImage,
    handleCancel,
  };
}
