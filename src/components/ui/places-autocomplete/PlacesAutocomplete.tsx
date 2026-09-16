"use client";

import * as React from "react";
import { useState, useRef, useEffect, useCallback } from "react";
import { MapPin, Loader2, X, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlacesSearch } from "./usePlacesSearch";
import type { PlaceResponseDto } from "@/@core";

export interface PlacesAutocompleteProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "onSelect"
> {
  value?: string;
  onChange?: (value: string) => void;
  onSelect?: (place: PlaceResponseDto) => void;
  placeholder?: string;
  className?: string;
  dropdownClassName?: string;
}

export const PlacesAutocomplete = React.forwardRef<HTMLInputElement, PlacesAutocompleteProps>(
  (
    {
      value = "",
      onChange,
      onSelect,
      placeholder = "Buscar dirección o punto de referencia...",
      className,
      dropdownClassName,
      disabled,
      ...props
    },
    ref,
  ) => {
    const [inputValue, setInputValue] = useState<string>(value);
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const containerRef = useRef<HTMLDivElement>(null);
    const internalInputRef = useRef<HTMLInputElement | null>(null);

    // Sincronizar estado interno con prop value externa si cambia
    useEffect(() => {
      setInputValue(value || "");
    }, [value]);

    const { results, isLoading, error, clearResults } = usePlacesSearch(inputValue, {
      debounceMs: 400,
      minChars: 3,
      limit: 5,
    });

    // Abrir dropdown cuando hay resultados o está cargando y el input tiene foco
    useEffect(() => {
      if (
        (results.length > 0 || isLoading || error) &&
        document.activeElement === internalInputRef.current
      ) {
        setIsOpen(true);
      }
    }, [results, isLoading, error]);

    // Manejar click fuera para cerrar
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setIsOpen(false);
          setHighlightedIndex(-1);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      setInputValue(newValue);
      onChange?.(newValue);
      setHighlightedIndex(-1);
      if (!isOpen && newValue.trim().length >= 3) {
        setIsOpen(true);
      }
    };

    const handleSelectPlace = useCallback(
      (place: PlaceResponseDto) => {
        setInputValue(place.displayName);
        onChange?.(place.displayName);
        onSelect?.(place);
        setIsOpen(false);
        setHighlightedIndex(-1);
        clearResults();
      },
      [onChange, onSelect, clearResults],
    );

    const handleClear = () => {
      setInputValue("");
      onChange?.("");
      clearResults();
      setIsOpen(false);
      internalInputRef.current?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!isOpen || results.length === 0) {
        if (e.key === "ArrowDown" && results.length > 0) {
          setIsOpen(true);
          setHighlightedIndex(0);
          e.preventDefault();
        }
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
      } else if (e.key === "Enter") {
        if (highlightedIndex >= 0 && highlightedIndex < results.length) {
          e.preventDefault();
          handleSelectPlace(results[highlightedIndex]);
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    };

    // Combinar la referencia externa con la interna
    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        internalInputRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
        }
      },
      [ref],
    );

    return (
      <div ref={containerRef} className="relative w-full">
        {/* Contenedor del Input */}
        <div className="relative flex items-center">
          <MapPin
            className={cn(
              "absolute left-3 h-4 w-4 transition-colors duration-200 pointer-events-none",
              isOpen ? "text-primary" : "text-muted-foreground",
            )}
          />
          <input
            ref={setRefs}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onFocus={() => {
              if (inputValue.trim().length >= 3 && (results.length > 0 || isLoading)) {
                setIsOpen(true);
              }
            }}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder={placeholder}
            autoComplete="off"
            className={cn(
              "flex h-9 w-full rounded-md border border-input bg-transparent pl-9 pr-9 py-1 text-base shadow-sm transition-all duration-200 ease-in-out placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
              className,
            )}
            {...props}
          />
          {/* Indicador de estado a la derecha */}
          <div className="absolute right-2.5 flex items-center gap-1">
            {isLoading && (
              <Loader2 className="h-4 w-4 animate-spin text-primary transition-opacity duration-200" />
            )}
            {!isLoading && inputValue && !disabled && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Limpiar dirección"
                className="h-5 w-5 rounded-full flex items-center justify-center text-muted-foreground/70 hover:text-foreground hover:bg-muted transition-colors duration-150"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Dropdown de Sugerencias OSM */}
        {isOpen && (
          <div
            className={cn(
              "absolute z-50 mt-1.5 w-full rounded-lg border border-border/80 bg-popover text-popover-foreground shadow-lg backdrop-blur-sm overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150",
              dropdownClassName,
            )}
          >
            {isLoading && results.length === 0 && (
              <div className="flex items-center gap-2.5 px-3 py-3 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                <span>Buscando direcciones en OpenStreetMap...</span>
              </div>
            )}

            {!isLoading && error && (
              <div className="px-3 py-2.5 text-xs text-destructive flex items-center gap-2">
                <span>{error}</span>
              </div>
            )}

            {!isLoading && !error && results.length === 0 && inputValue.trim().length >= 3 && (
              <div className="px-3 py-3 text-xs text-muted-foreground text-center">
                No se encontraron sugerencias para esta ubicación.
              </div>
            )}

            {results.length > 0 && (
              <ul className="max-h-60 overflow-y-auto py-1 divide-y divide-border/30">
                {results.map((place, idx) => {
                  const isHighlighted = idx === highlightedIndex;
                  const locationDetail = [place.city, place.state, place.country]
                    .filter(Boolean)
                    .join(", ");

                  return (
                    <li
                      key={`${place.lat}-${place.lon}-${idx}`}
                      onClick={() => handleSelectPlace(place)}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      className={cn(
                        "group flex items-start gap-2.5 px-3 py-2 text-sm cursor-pointer transition-colors duration-150",
                        isHighlighted
                          ? "bg-accent text-accent-foreground"
                          : "hover:bg-accent/60 text-foreground",
                      )}
                    >
                      <Navigation
                        className={cn(
                          "h-3.5 w-3.5 mt-0.5 shrink-0 transition-colors duration-150",
                          isHighlighted ? "text-primary" : "text-muted-foreground/60",
                        )}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium leading-snug line-clamp-2">
                          {place.displayName}
                        </p>
                        {locationDetail && (
                          <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                            {locationDetail}
                            {place.type && (
                              <span className="ml-1.5 uppercase px-1 py-0.2 rounded bg-muted text-muted-foreground font-mono text-[9px]">
                                {place.type}
                              </span>
                            )}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {/* Footer con atribución a OpenStreetMap */}
            <div className="px-3 py-1 bg-muted/40 border-t border-border/40 text-[10px] text-muted-foreground/70 flex items-center justify-between">
              <span>Sugerencias geográficas</span>
              <span className="font-mono">OpenStreetMap</span>
            </div>
          </div>
        )}
      </div>
    );
  },
);

PlacesAutocomplete.displayName = "PlacesAutocomplete";
