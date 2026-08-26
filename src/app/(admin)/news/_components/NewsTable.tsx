"use client";

import { useCallback, useRef, useState } from "react";
import { useNews } from "../_hooks/use-news";
import type { NewsQueryParams } from "../_hooks/use-news";
import { NewsCategory, NewsStatus } from "@/@core/types/news.types";

import { NewsFiltersBar } from "./NewsFiltersBar";
import { NewsStatsBanner } from "./NewsStatsBanner";
import { NewsTableRow } from "./NewsTableRow";
import { AdminPagination } from "@/components/ui/admin-pagination";
import { TableEmptyState } from "@/components/ui/table-empty-state";
import { TableErrorState } from "@/components/ui/table-error-state";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";
import { deleteNews } from "../_actions/delete-news";

import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface NewsTableProps {
  initialPage?: number;
  initialQ?: string;
  initialSearch?: string;
  initialCategoria?: NewsCategory | "";
  initialEstado?: NewsStatus | "";
  initialDateFrom?: string;
  initialDateTo?: string;
}

export function NewsTable({
  initialPage = 1,
  initialQ = "",
  initialSearch = "",
  initialCategoria = "",
  initialEstado = "",
  initialDateFrom = "",
  initialDateTo = "",
}: NewsTableProps) {
  const tableTopRef = useRef<HTMLDivElement>(null);

  const [filters, setFilters] = useState<NewsQueryParams>({
    page: initialPage,
    limit: 10,
    q: initialQ || initialSearch || "",
    categoria: initialCategoria,
    estado: initialEstado,
    dateFrom: initialDateFrom,
    dateTo: initialDateTo,
  });

  const { data, isLoading, isFetching, isPlaceholderData, error } = useNews(filters);

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleFilterChange = useCallback((partial: Partial<NewsQueryParams>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleReset = useCallback(() => {
    setFilters({
      page: 1,
      limit: 10,
      q: "",
      search: "",
      categoria: "",
      estado: "",
      dateFrom: "",
      dateTo: "",
    });
  }, []);

  const handlePageChange = useCallback((newPage: number) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
    setTimeout(() => {
      tableTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  }, []);

  const handleDeleteRequest = useCallback((id: string) => {
    setDeleteId(id);
  }, []);

  const isTransitioning = isPlaceholderData && isFetching;
  const news = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-4" ref={tableTopRef}>
      {/* Stats banner — loaded vs loading skeleton */}
      {!isLoading && !error && <NewsStatsBanner data={news} meta={meta} />}

      {/* Loading State */}
      {isLoading && <TableSkeleton showFilterBar={false} />}

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-border/50 bg-card overflow-hidden shadow-2xs p-6">
          <TableErrorState />
        </div>
      )}

      {/* Table card */}
      {!isLoading && !error && (
        <div className="rounded-xl border border-border/50 bg-card shadow-sm overflow-hidden">
          {/* Filters */}
          <NewsFiltersBar
            filters={{
              q: filters.q,
              search: filters.search,
              categoria: filters.categoria,
              estado: filters.estado,
              dateFrom: filters.dateFrom,
              dateTo: filters.dateTo,
            }}
            onChange={handleFilterChange}
            onReset={handleReset}
            isLoading={isLoading}
          />

          {/* Divider */}
          <div className="border-t border-border/40" />

          {/* Table wrapper with skeleton transition overlay */}
          <div className="relative">
            {isTransitioning && (
              <div className="absolute inset-0 bg-card/60 backdrop-blur-[1px] z-10 flex items-start pt-12 justify-center pointer-events-none">
                <div className="flex items-center gap-2 text-xs text-muted-foreground bg-background border border-border/50 rounded-full px-3 py-1.5 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  Cargando…
                </div>
              </div>
            )}

            {news.length === 0 ? (
              <TableEmptyState
                createHref="/news/new"
                createLabel="Nueva Noticia"
                onReset={handleReset}
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40 border-b border-border/60">
                    <TableHead className="w-12 pl-4" />
                    <TableHead className="font-semibold text-foreground min-w-[260px]">
                      Título
                    </TableHead>
                    <TableHead className="font-semibold text-foreground">Categoría</TableHead>
                    <TableHead className="font-semibold text-foreground">Estado</TableHead>
                    <TableHead className="font-semibold text-foreground">Fecha</TableHead>
                    <TableHead className="text-center font-semibold text-foreground">
                      Acciones
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {news.map((item) => (
                    <NewsTableRow
                      key={item.id}
                      item={item}
                      onDelete={() => handleDeleteRequest(item.id)}
                    />
                  ))}
                </TableBody>
              </Table>
            )}
          </div>

          {/* Pagination */}
          {data && meta && meta.total > 0 && (
            <AdminPagination
              page={filters.page ?? 1}
              totalPages={meta.totalPages}
              total={meta.total}
              limit={filters.limit ?? 10}
              onPageChange={handlePageChange}
              isTransitioning={isTransitioning}
            />
          )}
        </div>
      )}

      {/* Dialogs */}
      {deleteId && (
        <DeleteConfirmDialog
          open={!!deleteId}
          onOpenChange={(open) => !open && setDeleteId(null)}
          id={deleteId}
          entityName="la noticia"
          title={news.find((n) => n.id === deleteId)?.tituloEs || "esta noticia"}
          onConfirm={deleteNews}
          queryKeyToInvalidate={["news"]}
        />
      )}
    </div>
  );
}
