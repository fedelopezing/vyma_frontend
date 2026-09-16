# RFC-006: Dynamic Module-Aware Sidebar

**Fecha:** 2026-08-25
**Estado:** Aprobado para implementar

## Contexto

Actualmente el `AppSidebar` tiene los ítems de navegación hardcodeados como un array estático. El backend ya devuelve en el payload del login la lista de módulos activos de la empresa (`activeModules`) dentro del objeto de sesión NextAuth, pero el frontend no los utiliza para filtrar la navegación.

**Sesión actual expuesta por NextAuth:**

```json
{
  "user": {
    "company": {
      "activeModules": ["NEWS", "EVENTS", "MEMBERS", "ADS", "EXCHANGE_RATES"]
    }
  }
}
```

La sesión ya persiste correctamente estos datos en `auth.config.ts`. El único cambio necesario es **consumirlos en el layout del sidebar**.

## Objetivo

Convertir el sidebar en dinámico: cada empresa verá solo los módulos que tiene contratados. Dashboard siempre visible como ruta base.

---

## Módulos del Backend (`CompanyModule` Enum)

| Módulo            | Ruta Admin         | Ícono          |
| :---------------- | :----------------- | :------------- |
| `NEWS`            | `/news`            | `Newspaper`    |
| `EVENTS`          | `/eventos`         | `CalendarDays` |
| `MEMBERS`         | `/socios`          | `UserCheck`    |
| `ADS`             | `/publicidad`      | `Megaphone`    |
| `EXCHANGE_RATES`  | `/tipos-de-cambio` | `TrendingUp`   |
| `SCHEDULES`       | `/horarios`        | `Clock`        |
| `SCHEDULE_BREAKS` | `/descansos`       | `Coffee`       |
| `SERVICES`        | `/servicios`       | `Settings2`    |
| `STAFF`           | `/personal`        | `Users`        |
| `CLIENTS`         | `/clientes`        | `Building2`    |

---

## Proposed Changes

### Capa 1: Tipos

#### [MODIFY] `src/@core/types/menu-item.type.ts`

Agregar el campo opcional `module` para asociar cada ítem de menú al enum del backend.

```typescript
import type { LucideIcon } from "lucide-react";

export type MenuItemType = {
  title: string;
  url: string;
  icon?: LucideIcon;
  isActive?: boolean;
  module?: string; // Nuevo: vincula con CompanyModule del backend
  items?: {
    title: string;
    url: string;
  }[];
};
```

---

### Capa 2: Registro Maestro de Módulos

#### [NEW] `src/@core/config/modules-registry.ts`

Único punto donde se mantiene el mapeo `CompanyModule → MenuItemType`. Agregar un módulo al sistema = agregar una línea a este archivo.

```typescript
import {
  LayoutDashboard,
  Newspaper,
  CalendarDays,
  UserCheck,
  Megaphone,
  TrendingUp,
  Clock,
  Coffee,
  Settings2,
  Users,
  Building2,
} from "lucide-react";
import type { MenuItemType } from "@/@core/types/menu-item.type";

/** Ítems siempre visibles, sin importar los módulos activos */
export const BASE_NAV_ITEMS: MenuItemType[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
];

/** Mapeo completo CompanyModule → configuración de menú */
export const MODULE_NAV_REGISTRY: Record<string, MenuItemType> = {
  NEWS: {
    title: "Noticias",
    url: "/news",
    icon: Newspaper,
    module: "NEWS",
    items: [{ title: "Gestión de Noticias", url: "/news" }],
  },
  EVENTS: {
    title: "Eventos",
    url: "/eventos",
    icon: CalendarDays,
    module: "EVENTS",
    items: [{ title: "Gestión de Eventos", url: "/eventos" }],
  },
  MEMBERS: {
    title: "Socios",
    url: "/socios",
    icon: UserCheck,
    module: "MEMBERS",
    items: [{ title: "Gestión de Socios", url: "/socios" }],
  },
  ADS: {
    title: "Publicidad",
    url: "/publicidad",
    icon: Megaphone,
    module: "ADS",
    items: [{ title: "Gestión de Avisos", url: "/publicidad" }],
  },
  EXCHANGE_RATES: {
    title: "Tipos de Cambio",
    url: "/tipos-de-cambio",
    icon: TrendingUp,
    module: "EXCHANGE_RATES",
    items: [{ title: "Cotizaciones", url: "/tipos-de-cambio" }],
  },
  SCHEDULES: {
    title: "Horarios",
    url: "/horarios",
    icon: Clock,
    module: "SCHEDULES",
    items: [{ title: "Gestión de Horarios", url: "/horarios" }],
  },
  SCHEDULE_BREAKS: {
    title: "Descansos",
    url: "/descansos",
    icon: Coffee,
    module: "SCHEDULE_BREAKS",
    items: [{ title: "Gestión de Descansos", url: "/descansos" }],
  },
  SERVICES: {
    title: "Servicios",
    url: "/servicios",
    icon: Settings2,
    module: "SERVICES",
    items: [{ title: "Gestión de Servicios", url: "/servicios" }],
  },
  STAFF: {
    title: "Personal",
    url: "/personal",
    icon: Users,
    module: "STAFF",
    items: [{ title: "Gestión de Personal", url: "/personal" }],
  },
  CLIENTS: {
    title: "Clientes",
    url: "/clientes",
    icon: Building2,
    module: "CLIENTS",
    items: [{ title: "Gestión de Clientes", url: "/clientes" }],
  },
};

/**
 * Construye el array de ítems de navegación filtrado por los módulos activos.
 * @param activeModules - Lista de módulos activos de la empresa (ej: ["NEWS", "STAFF"])
 * @returns Array de MenuItemType para renderizar en el sidebar
 */
export function buildNavItems(activeModules?: string[]): MenuItemType[] {
  if (!activeModules || activeModules.length === 0) {
    return BASE_NAV_ITEMS;
  }

  const moduleItems = activeModules
    .map((mod) => MODULE_NAV_REGISTRY[mod])
    .filter(Boolean) as MenuItemType[];

  return [...BASE_NAV_ITEMS, ...moduleItems];
}
```

---

### Capa 3: AppSidebar

#### [MODIFY] `src/components/sidebar/app-sidebar.tsx`

Recibe `navItems: MenuItemType[]` como prop, eliminando el array estático `data`.

```tsx
"use client";

import * as React from "react";
import Image from "next/image";

import { Sidebar, SidebarContent, SidebarHeader, SidebarRail } from "@/components/ui/sidebar";
import { NavMain } from "@/components/sidebar/nav-main";
import type { MenuItemType } from "@/@core";

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  navItems: MenuItemType[];
}

export function AppSidebar({ navItems, ...props }: AppSidebarProps) {
  return (
    <Sidebar ...>
      <SidebarHeader>
        {/* Logo */}
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
```

---

### Capa 4: Layout RSC

#### [MODIFY] `src/app/(admin)/layout.tsx`

El RSC extrae `activeModules` de la sesión y calcula el nav antes de renderizar.

```tsx
import { auth } from "@/lib/auth";
import { buildNavItems } from "@/@core/config/modules-registry";
import { AppSidebar } from "@/components/sidebar/app-sidebar";

const AdminLayout = async ({ children }) => {
  const session = await auth();
  const activeModules = session?.user?.company?.activeModules;
  const navItems = buildNavItems(activeModules);

  return (
    <SidebarProvider>
      <AppSidebar navItems={navItems} />
      {/* ... resto del layout */}
    </SidebarProvider>
  );
};
```

---

## Plan de Implementación

- [x] Modificar `src/@core/types/menu-item.type.ts`
- [x] Crear `src/@core/config/modules-registry.ts`
- [x] Modificar `AppSidebar` para recibir `navItems` como prop
- [x] Modificar `(admin)/layout.tsx` para construir y pasar el nav

## Verification Plan

1. [x] Login con `activeModules: ["NEWS", "EVENTS"]` → sidebar muestra solo Noticias y Eventos + Dashboard.
2. [x] Login con `activeModules: ["STAFF", "CLIENTS"]` → sidebar muestra solo Personal y Clientes + Dashboard.
3. [x] Sin `activeModules` (vacío) → sidebar muestra únicamente Dashboard.
4. [x] `npm run lint` pasa con 0 errores.
