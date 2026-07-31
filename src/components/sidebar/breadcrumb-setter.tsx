"use client";

import { useEffect } from "react";
import { useBreadcrumb } from "@/contexts/breadcrumb-context";

type BreadcrumbItem = { title: string; url?: string };

interface BreadcrumbSetterProps {
  items: BreadcrumbItem[];
}

/**
 * Client Component hoja que se limita a sincronizar los items del breadcrumb
 * con el contexto. Permite que el page.tsx padre sea un RSC puro.
 */
export function BreadcrumbSetter({ items }: BreadcrumbSetterProps) {
  const { setItems } = useBreadcrumb();

  useEffect(() => {
    setItems(items);
  }, [items, setItems]);

  return null;
}
