"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Search, X, Loader2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface SearchableSelectOption<T = string | number> {
  value: T;
  label: string;
  subLabel?: string;
  badge?: string;
  icon?: React.ReactNode;
  metadata?: unknown;
}

export interface SearchableSelectProps<T = string | number> {
  options: SearchableSelectOption<T>[];
  value?: T | null;
  onChange: (value: T | null, option?: SearchableSelectOption<T> | null) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  isLoading?: boolean;
  disabled?: boolean;
  clearable?: boolean;
  className?: string;
  triggerClassName?: string;
  renderOption?: (option: SearchableSelectOption<T>, isSelected: boolean) => React.ReactNode;
}

export function SearchableSelect<T extends string | number = string | number>({
  options,
  value,
  onChange,
  placeholder = "Seleccionar opción...",
  searchPlaceholder = "Buscar...",
  emptyMessage = "No se encontraron resultados.",
  isLoading = false,
  disabled = false,
  clearable = true,
  className,
  triggerClassName,
  renderOption,
}: SearchableSelectProps<T>) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listboxId = React.useId();

  const selectedOption = React.useMemo(() => {
    if (value === undefined || value === null || value === "") return null;
    return options.find((opt) => String(opt.value) === String(value)) || null;
  }, [options, value]);

  const filteredOptions = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => {
      const matchLabel = opt.label.toLowerCase().includes(q);
      const matchSub = opt.subLabel ? opt.subLabel.toLowerCase().includes(q) : false;
      const matchBadge = opt.badge ? opt.badge.toLowerCase().includes(q) : false;
      return matchLabel || matchSub || matchBadge;
    });
  }, [options, search]);

  React.useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      setSearch("");
    }
  };

  const handleSelect = (option: SearchableSelectOption<T>) => {
    onChange(option.value, option);
    handleOpenChange(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null, null);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild disabled={disabled}>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-haspopup="listbox"
          className={cn(
            "group flex h-10 w-full items-center justify-between rounded-xl border border-input bg-card/60 px-3 py-2 text-xs transition-all duration-200 outline-none select-none",
            "hover:border-primary/40 hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary",
            open && "border-primary/50 ring-2 ring-primary/20 bg-card",
            disabled && "cursor-not-allowed opacity-50 bg-muted/30",
            triggerClassName,
            className,
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1 mr-2">
            {selectedOption ? (
              <>
                {selectedOption.icon && (
                  <div className="shrink-0 text-primary">{selectedOption.icon}</div>
                )}
                <div className="flex items-center gap-2 min-w-0 flex-1 truncate">
                  <span className="font-semibold text-foreground truncate">
                    {selectedOption.label}
                  </span>
                  {selectedOption.subLabel && (
                    <span className="text-[11px] text-muted-foreground truncate hidden sm:inline">
                      • {selectedOption.subLabel}
                    </span>
                  )}
                </div>
                {selectedOption.badge && (
                  <Badge
                    variant="secondary"
                    className="shrink-0 text-[10px] font-mono px-1.5 py-0.5"
                  >
                    {selectedOption.badge}
                  </Badge>
                )}
              </>
            ) : (
              <span className="text-muted-foreground truncate">{placeholder}</span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {clearable && selectedOption && !disabled && (
              <span
                role="button"
                tabIndex={0}
                onClick={handleClear}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onChange(null, null);
                  }
                }}
                className="h-4 w-4 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                title="Limpiar selección"
              >
                <X className="h-3 w-3" />
              </span>
            )}
            <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground/70 group-hover:text-foreground transition-colors" />
          </div>
        </button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-[var(--radix-popover-trigger-width)] min-w-[280px] p-2 rounded-xl border border-border/80 bg-popover text-popover-foreground shadow-xl backdrop-blur-sm"
      >
        {/* Search input */}
        <div className="relative mb-2">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <Input
            ref={inputRef}
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 text-xs h-8 bg-muted/30 border-border/60"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Options list */}
        <div id={listboxId} role="listbox" className="max-h-60 overflow-y-auto space-y-1 pr-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-6 text-xs text-muted-foreground gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              Cargando opciones...
            </div>
          ) : filteredOptions.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground">{emptyMessage}</div>
          ) : (
            filteredOptions.map((option) => {
              const isSelected = String(option.value) === String(value);

              if (renderOption) {
                return (
                  <div
                    key={String(option.value)}
                    onClick={() => handleSelect(option)}
                    className="cursor-pointer"
                  >
                    {renderOption(option, isSelected)}
                  </div>
                );
              }

              return (
                <button
                  key={String(option.value)}
                  type="button"
                  onClick={() => handleSelect(option)}
                  className={cn(
                    "w-full flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-all duration-150 outline-none select-none",
                    isSelected
                      ? "bg-primary/10 text-primary font-medium"
                      : "hover:bg-muted/60 text-foreground",
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {option.icon && (
                      <div
                        className={cn(
                          "shrink-0",
                          isSelected ? "text-primary" : "text-muted-foreground",
                        )}
                      >
                        {option.icon}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "truncate",
                          isSelected ? "font-semibold text-primary" : "text-foreground",
                        )}
                      >
                        {option.label}
                      </p>
                      {option.subLabel && (
                        <p className="text-[11px] text-muted-foreground truncate">
                          {option.subLabel}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {option.badge && (
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {option.badge}
                      </Badge>
                    )}
                    {isSelected && <Check className="h-3.5 w-3.5 text-primary" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
