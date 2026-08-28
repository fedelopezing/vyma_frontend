import { Globe, FileEdit } from "lucide-react";
import { NewsCategory, NewsStatus } from "@/@core/types/news.types";
import type { NewsFormData } from "../_types";

export const MAX_NEWS_IMAGE_SIZE_MB = 5;
export const MAX_NEWS_IMAGE_SIZE_BYTES = MAX_NEWS_IMAGE_SIZE_MB * 1024 * 1024;

export const DEFAULT_NEWS_FORM_VALUES: NewsFormData = {
  tituloEs: "",
  resumenEs: "",
  contenidoEs: "",
  tituloEn: "",
  resumenEn: "",
  contenidoEn: "",
  imagenPortada: "",
  categoria: NewsCategory.NOTICIA,
  estado: NewsStatus.BORRADOR,
};

export const NEWS_CATEGORY_OPTIONS = [
  { value: NewsCategory.NOTICIA, label: "Noticia" },
  { value: NewsCategory.COMUNICADO, label: "Comunicado" },
  { value: NewsCategory.EVENTO_SOCIO, label: "Evento de Socio" },
] as const;

export const NEWS_STATUS_OPTIONS = [
  { value: NewsStatus.BORRADOR, label: "Borrador" },
  { value: NewsStatus.PUBLICADO, label: "Publicado" },
] as const;

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  [NewsCategory.NOTICIA]: "Noticias",
  [NewsCategory.COMUNICADO]: "Comunicados",
  [NewsCategory.EVENTO_SOCIO]: "Eventos",
};

export const CATEGORY_CONFIG: Record<NewsCategory, { label: string; className: string }> = {
  [NewsCategory.NOTICIA]: {
    label: "Noticia",
    className: "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20",
  },
  [NewsCategory.COMUNICADO]: {
    label: "Comunicado",
    className:
      "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20 hover:bg-violet-500/20",
  },
  [NewsCategory.EVENTO_SOCIO]: {
    label: "Evento",
    className:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20",
  },
};

export const STATUS_CONFIG = {
  [NewsStatus.PUBLICADO]: {
    label: "Publicado",
    icon: Globe,
    className:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20",
    dotClass: "bg-emerald-500",
  },
  [NewsStatus.BORRADOR]: {
    label: "Borrador",
    icon: FileEdit,
    className:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20",
    dotClass: "bg-amber-500",
  },
} as const;
