"use client";

import { useState, useEffect, useRef } from "react";
import { api } from "@/lib/axios";
import type { PlaceResponseDto } from "@/@core";

interface UsePlacesSearchOptions {
  debounceMs?: number;
  minChars?: number;
  limit?: number;
}

export function usePlacesSearch(query: string, options: UsePlacesSearchOptions = {}) {
  const { debounceMs = 400, minChars = 3, limit = 5 } = options;
  const [results, setResults] = useState<PlaceResponseDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [prevQuery, setPrevQuery] = useState(query);
  const abortControllerRef = useRef<AbortController | null>(null);
  const trimmedQuery = query.trim();

  if (prevQuery !== query) {
    setPrevQuery(query);
    if (trimmedQuery.length < minChars) {
      setResults([]);
      setIsLoading(false);
      setError(null);
    }
  }

  useEffect(() => {
    const trimmed = query.trim();

    if (trimmed.length < minChars) {
      return;
    }

    const handler = setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      // Cancel previous in-flight request if exists
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();

      try {
        const response = await api.get<PlaceResponseDto[]>("/places/search", {
          params: { q: trimmed, limit },
          signal: abortControllerRef.current.signal,
        });

        setResults(response.data || []);
      } catch (err: unknown) {
        // Ignorar si fue cancelado
        if (err && typeof err === "object" && "name" in err && err.name === "CanceledError") {
          return;
        }
        console.error("Error al buscar lugares:", err);
        setError("No se pudieron cargar sugerencias de ubicación.");
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, debounceMs);

    return () => {
      clearTimeout(handler);
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [query, debounceMs, minChars, limit]);

  const clearResults = () => {
    setResults([]);
    setError(null);
  };

  return { results, isLoading, error, clearResults, setResults };
}
