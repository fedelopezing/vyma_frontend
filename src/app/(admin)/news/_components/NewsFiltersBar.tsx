"use client";

import { useRef, useState } from "react";
import { Search, X, SlidersHorizontal, CalendarDays } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NewsCategory, NewsStatus } from "@/@core/types/news.types";
import type { NewsQueryParams } from "../_hooks/use-news";

const CATEGORY_OPTIONS = [
  { value: NewsCategory.NOTICIA, label: "Noticia" },
  { value: NewsCategory.COMUNICADO, label: "Comunicado" },
  { value: NewsCategory.EVENTO_SOCIO, label: "Evento de socio" },
];

const STATUS_OPTIONS = [
  { value: NewsStatus.PUBLICADO, label: "Publicado" },
  { value: NewsStatus.BORRADOR, label: "Borrador" },
];

interface NewsFiltersBarProps {
  filters: Pick<NewsQueryParams, "q" | "search" | "categoria" | "estado" | "dateFrom" | "dateTo">;
  onChange: (filters: Partial<NewsQueryParams>) => void;
  onReset: () => void;
  isLoading?: boolean;
}

export function NewsFiltersBar({ filters, onChange, onReset, isLoading }: NewsFiltersBarProps) {
  const currentQuery = filters.q ?? filters.search ?? "";
  const [prevQuery, setPrevQuery] = useState(currentQuery);
  const [localSearch, setLocalSearch] = useState(currentQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showDateFilters, setShowDateFilters] = useState(!!(filters.dateFrom || filters.dateTo));

  // Sync external reset during render
  if (prevQuery !== currentQuery) {
    setPrevQuery(currentQuery);
    setLocalSearch(currentQuery);
  }

  const handleSearchChange = (value: string) => {
    setLocalSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onChange({ q: value, search: value, page: 1 });
    }, 300);
  };

  const handleClearSearch = () => {
    setLocalSearch("");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    onChange({ q: "", search: "", page: 1 });
  };

  const hasActiveFilters =
    !!currentQuery ||
    !!filters.categoria ||
    !!filters.estado ||
    !!filters.dateFrom ||
    !!filters.dateTo;

  return (
    <div className="space-y-3 px-4 pt-4 pb-3">
      {/* Row 1: Search + toggles */}
      <div className="flex flex-col sm:flex-row gap-2">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            type="text"
            placeholder="Buscar por título, resumen…"
            value={localSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9 pr-9 h-9 text-sm bg-background transition-all duration-200 focus-visible:ring-primary/50"
            disabled={isLoading}
          />
          {localSearch && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-150"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Categoria select */}
        <Select
          value={filters.categoria ?? ""}
          onValueChange={(val) => onChange({ categoria: val as NewsCategory | "", page: 1 })}
          disabled={isLoading}
        >
          <SelectTrigger className="h-9 w-full sm:w-[170px] text-sm">
            <SelectValue placeholder="Categoría" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORY_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Estado select */}
        <Select
          value={filters.estado ?? ""}
          onValueChange={(val) => onChange({ estado: val as NewsStatus | "", page: 1 })}
          disabled={isLoading}
        >
          <SelectTrigger className="h-9 w-full sm:w-[150px] text-sm">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Date range toggle */}
        <Button
          variant={showDateFilters ? "secondary" : "outline"}
          size="sm"
          className="h-9 gap-1.5 text-sm shrink-0"
          onClick={() => setShowDateFilters((v) => !v)}
          title="Filtrar por fechas"
        >
          <CalendarDays className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Fechas</span>
        </Button>

        {/* Clear filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-9 gap-1.5 text-sm text-muted-foreground hover:text-destructive shrink-0 transition-colors duration-150"
            onClick={() => {
              setLocalSearch("");
              setShowDateFilters(false);
              onReset();
            }}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Limpiar
          </Button>
        )}
      </div>

      {/* Row 2: Date range (collapsible) */}
      {showDateFilters && (
        <div className="flex flex-col sm:flex-row gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="flex items-center gap-2 flex-1">
            <label className="text-xs text-muted-foreground whitespace-nowrap font-medium">
              Desde
            </label>
            <DatePicker
              value={filters.dateFrom ?? ""}
              onChange={(val) => onChange({ dateFrom: val || undefined, page: 1 })}
              className="h-9 text-sm"
              disabled={isLoading}
              placeholder="Desde"
            />
          </div>
          <div className="flex items-center gap-2 flex-1">
            <label className="text-xs text-muted-foreground whitespace-nowrap font-medium">
              Hasta
            </label>
            <DatePicker
              value={filters.dateTo ?? ""}
              onChange={(val) => onChange({ dateTo: val || undefined, page: 1 })}
              className="h-9 text-sm"
              disabled={isLoading}
              placeholder="Hasta"
            />
          </div>
        </div>
      )}
    </div>
  );
}
