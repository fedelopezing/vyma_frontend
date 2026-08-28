"use client";

import Link from "next/link";
import { Plus, type LucideIcon, SearchX } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export interface TableEmptyStateProps {
  title?: string;
  description?: string;
  createHref?: string;
  createLabel?: string;
  onReset?: () => void;
  colSpan?: number;
  icon?: LucideIcon;
}

export function TableEmptyState({
  title = "No se encontraron resultados",
  description = "No encontramos registros con los filtros actuales. Prueba ajustar la búsqueda o limpiar los filtros.",
  createHref,
  createLabel = "Crear Nuevo",
  onReset,
  colSpan = 6,
  icon: Icon = SearchX,
}: TableEmptyStateProps) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan}>
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-muted/60">
            <Icon className="w-7 h-7 text-muted-foreground/50" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">{title}</p>
            <p className="text-xs text-muted-foreground max-w-xs">
              {description}{" "}
              {onReset && (
                <button
                  type="button"
                  onClick={onReset}
                  className="text-primary underline underline-offset-2 hover:text-primary/80 transition-colors cursor-pointer"
                >
                  limpiar los filtros
                </button>
              )}
            </p>
          </div>
          {createHref && (
            <Link href={createHref}>
              <Button size="sm" className="mt-1 gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                {createLabel}
              </Button>
            </Link>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}
