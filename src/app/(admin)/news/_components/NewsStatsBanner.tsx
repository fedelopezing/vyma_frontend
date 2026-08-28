"use client";

import { useMemo } from "react";
import type { News } from "@/@core/types/news.types";
import type { PaginationMeta } from "@/@core/types/api-response.types";
import { calculateNewsStats, buildNewsStatsItems } from "../_lib/stats.utils";
import { StatsBanner } from "@/components/admin/stats-banner";

interface NewsStatsBannerProps {
  data?: News[];
  meta?: PaginationMeta;
}

export function NewsStatsBanner({ data = [], meta }: NewsStatsBannerProps) {
  const items = useMemo(() => {
    const stats = calculateNewsStats(data, meta?.total);
    return buildNewsStatsItems(stats);
  }, [data, meta?.total]);

  return <StatsBanner items={items} />;
}
