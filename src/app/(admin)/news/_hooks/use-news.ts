"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { PaginatedResponse } from "@/@core/types/api-response.types";
import type { News, NewsCategory, NewsStatus } from "@/@core/types/news.types";

export interface NewsQueryParams {
  page?: number;
  limit?: number;
  categoria?: NewsCategory | "";
  estado?: NewsStatus | "";
  q?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export function useNews(params: NewsQueryParams = {}) {
  const { search, q, ...rest } = params;
  const searchTerm = q !== undefined ? q : search;

  const queryParams: Record<string, unknown> = {
    ...rest,
    ...(searchTerm !== undefined ? { q: searchTerm } : {}),
  };

  // Strip empty strings so they don't get sent as query params
  const cleanParams = Object.fromEntries(
    Object.entries(queryParams).filter(([, v]) => v !== "" && v !== undefined),
  );

  return useQuery<PaginatedResponse<News>>({
    queryKey: ["news", cleanParams],
    queryFn: async () => {
      const { data } = await api.get("/news/admin", { params: cleanParams });
      return data;
    },
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}
