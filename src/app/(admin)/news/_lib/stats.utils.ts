import { Newspaper, Globe, FileEdit, Tag, type LucideIcon } from "lucide-react";
import { NewsStatus, type News, type NewsCategory } from "@/@core/types/news.types";
import { NEWS_CATEGORY_LABELS } from "./constants";

export interface NewsStats {
  total: number;
  published: number;
  drafts: number;
  topCategory?: NewsCategory;
}

export interface NewsStatItem {
  label: string;
  value: number | string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

/**
 * Calcula las métricas estadísticas a partir de una lista de noticias.
 */
export function calculateNewsStats(data: News[], totalOverride?: number): NewsStats {
  const published = data.filter((n) => n.estado === NewsStatus.PUBLICADO).length;
  const drafts = data.filter((n) => n.estado === NewsStatus.BORRADOR).length;

  const categoryCounts = data.reduce(
    (acc, n) => ({ ...acc, [n.categoria]: (acc[n.categoria] ?? 0) + 1 }),
    {} as Record<string, number>,
  );

  const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] as
    NewsCategory | undefined;

  return {
    published,
    drafts,
    total: totalOverride ?? data.length,
    topCategory,
  };
}

/**
 * Genera la configuración visual de cada tarjeta para el banner de estadísticas.
 */
export function buildNewsStatsItems(stats: NewsStats): NewsStatItem[] {
  return [
    {
      label: "Total noticias",
      value: stats.total,
      icon: Newspaper,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Publicadas",
      value: stats.published,
      icon: Globe,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Borradores",
      value: stats.drafts,
      icon: FileEdit,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      label: "Categoría top",
      value: stats.topCategory ? NEWS_CATEGORY_LABELS[stats.topCategory] : "—",
      icon: Tag,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
    },
  ];
}
