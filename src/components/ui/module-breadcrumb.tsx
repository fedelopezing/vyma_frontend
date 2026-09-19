"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  Users,
  LayoutDashboard,
  Settings,
  Building2,
  CalendarDays,
  type LucideIcon,
} from "lucide-react";
import { useBreadcrumb } from "@/contexts/breadcrumb-context";

export interface BreadcrumbItemOverride {
  title: string;
  url?: string;
}

interface ModuleBreadcrumbProps {
  /**
   * Ítems opcionales para sobreescribir el breadcrumb.
   * Si se omiten, se leen automáticamente del contexto (BreadcrumbSetter)
   * o se infieren dinámicamente según la ruta (pathname).
   */
  items?: BreadcrumbItemOverride[];
  className?: string;
}

const SECTION_ICONS: Record<string, LucideIcon> = {
  Personal: Users,
  Clientes: Building2,
  Dashboard: LayoutDashboard,
  Configuraciones: Settings,
  Reservas: CalendarDays,
};

/**
 * Componente unificado y reutilizable de Breadcrumb para todos los módulos de Vyma.
 */
export function ModuleBreadcrumb({ items: customItems, className }: ModuleBreadcrumbProps) {
  const pathname = usePathname();
  const { items: contextItems } = useBreadcrumb();

  let effectiveItems: BreadcrumbItemOverride[] = [];

  if (customItems && customItems.length > 0) {
    effectiveItems = customItems;
  } else if (contextItems && contextItems.length > 0) {
    effectiveItems = contextItems;
  } else {
    // Inferencia dinámica por pathname
    const segments = pathname.split("/").filter(Boolean);
    effectiveItems = segments.map((seg, idx) => {
      const url = "/" + segments.slice(0, idx + 1).join("/");
      let title = seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, " ");

      if (seg === "personal") title = "Personal";
      if (seg === "clientes") title = "Clientes";
      if (seg === "reservas") title = "Reservas";
      if (seg === "nuevo" || seg === "nueva") title = "Nueva";
      if (seg === "edit" || seg === "editar") title = "Editar";
      if (seg === "reprogramar") title = "Reprogramar";
      if (seg === "dashboard") title = "Dashboard";
      if (seg === "configuraciones") title = "Configuraciones";

      return { title, url };
    });
  }

  if (effectiveItems.length === 0) return null;

  const FirstIcon = SECTION_ICONS[effectiveItems[0]?.title];

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center gap-2 text-xs font-medium text-muted-foreground px-6 py-3.5 border-b border-border/40 bg-card/20 backdrop-blur-xs ${className ?? ""}`}
    >
      {effectiveItems.map((item, idx) => {
        const isLast = idx === effectiveItems.length - 1;
        const isFirst = idx === 0;

        return (
          <div key={idx} className="flex items-center gap-2">
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-40 shrink-0" />}

            {isLast ? (
              <span className="text-foreground font-semibold tracking-tight">{item.title}</span>
            ) : (
              <Link
                href={item.url ?? "#"}
                className="flex items-center gap-1.5 hover:text-foreground transition-colors"
              >
                {isFirst && FirstIcon && (
                  <FirstIcon className="h-3.5 w-3.5 text-primary shrink-0" />
                )}
                <span>{item.title}</span>
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
