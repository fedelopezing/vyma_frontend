"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildPageNumbers, cn } from "@/lib/utils";

export interface AdminPaginationProps {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPageChange: (p: number) => void;
  isTransitioning?: boolean;
}

export function AdminPagination({
  page,
  totalPages,
  total,
  limit,
  onPageChange,
  isTransitioning,
}: AdminPaginationProps) {
  const startCount = Math.min((page - 1) * limit + 1, total);
  const endCount = Math.min(page * limit, total);
  const pages = buildPageNumbers(page, totalPages);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border/50">
      {/* Counter */}
      <p className="text-xs text-muted-foreground font-medium order-2 sm:order-1">
        Mostrando{" "}
        <span className="font-mono text-foreground font-semibold">
          {startCount}–{endCount}
        </span>{" "}
        de <span className="font-mono text-foreground font-semibold">{total}</span> resultados
      </p>

      {/* Page buttons */}
      <div className="flex items-center gap-1 order-1 sm:order-2">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          disabled={page === 1 || isTransitioning}
          onClick={() => onPageChange(page - 1)}
          title="Página anterior"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>

        {pages.map((p, idx) =>
          p === "…" ? (
            <span
              key={`ellipsis-${idx}`}
              className="w-8 h-8 flex items-center justify-center text-xs text-muted-foreground select-none"
            >
              …
            </span>
          ) : (
            <Button
              key={p}
              variant={p === page ? "default" : "outline"}
              size="icon"
              className={cn(
                "h-8 w-8 text-xs font-medium transition-all duration-150",
                p === page && "shadow-sm",
              )}
              disabled={isTransitioning}
              onClick={() => onPageChange(p as number)}
            >
              {p}
            </Button>
          ),
        )}

        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          disabled={page === totalPages || isTransitioning}
          onClick={() => onPageChange(page + 1)}
          title="Página siguiente"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
