"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface TablePaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (newPage: number) => void;
  entityName?: string;
  className?: string;
}

/**
 * Componente universal de paginación de tablas para todos los módulos de Vyma.
 */
export function TablePagination({
  page,
  total,
  limit,
  onPageChange,
  entityName = "registros",
  className = "",
}: TablePaginationProps) {
  const totalPages = Math.ceil(total / limit) || 1;
  if (totalPages <= 1) return null;

  const startCount = Math.min((page - 1) * limit + 1, total);
  const endCount = Math.min(page * limit, total);

  return (
    <div className={`flex items-center justify-between px-1 py-2 ${className}`}>
      <p className="text-xs text-muted-foreground font-medium">
        Mostrando{" "}
        <span className="font-mono text-foreground font-semibold">
          {startCount}-{endCount}
        </span>{" "}
        de <span className="font-mono text-foreground font-semibold">{total}</span> {entityName}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page === 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
          className="h-8 text-xs gap-1 font-medium shadow-2xs transition-colors"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page === totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          className="h-8 text-xs gap-1 font-medium shadow-2xs transition-colors"
        >
          Siguiente
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
