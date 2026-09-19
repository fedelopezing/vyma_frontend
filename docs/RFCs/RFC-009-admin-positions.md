# RFC-009: Admin — Módulo de Puestos y Cargos (Positions)

**Fecha:** 2026-09-17
**Autor:** Frontend Tech Lead
**PRD:** [PRD-puestos-cargos.md](file:///c:/Users/fedel/Next/vyma_frontend/docs/Backend/PRD-puestos-cargos.md)
**Estado:** ✅ Aprobado — Contratos sincronizados desde `http://localhost:3100/api/v1/docs#/Positions`
**Próximo paso:** `/develop-module`

---

## 1. Contexto y Objetivos

Implementar el módulo de **Puestos y Cargos** en el Admin Next.js para que cada Tenant (empresa) pueda gestionar su catálogo propio de puestos laborales. El resultado reemplazará el campo `varchar` libre del formulario de Staff por un `<Select>` dinámico que consulta `/api/v1/positions`.

### Impacto en el frontend

- **Nueva sección de configuración:** `(admin)/configuraciones/puestos/` — CRUD completo de cargos.
- **Actualización del formulario de Staff:** Cambiar el input libre `position: string` por un selector dinámico que consuma los puestos activos del Tenant.
- **Actualización del tipo `StaffMember`:** Cambiar `position: string` → `positionId: number` + añadir `position?: Position` (relación embebida).

---

## 2. Contrato de la API (Sincronizado desde Swagger)

**Base URL:** `/api/v1/positions` | Requiere `Bearer` JWT | Roles: `TENANT_ADMIN` / `MANAGER`

### Endpoints

| Método   | Path             | Operación                | Body / Params                                  |
| :------- | :--------------- | :----------------------- | :--------------------------------------------- |
| `GET`    | `/positions`     | Listar cargos del Tenant | Query: `search?: string`, `isActive?: boolean` |
| `POST`   | `/positions`     | Crear cargo              | `CreatePositionDto`                            |
| `GET`    | `/positions/:id` | Obtener por ID           | Path: `id: number`                             |
| `PATCH`  | `/positions/:id` | Actualizar cargo         | `UpdatePositionDto`                            |
| `DELETE` | `/positions/:id` | Eliminar cargo           | Path: `id: number`                             |

### DTOs del Backend (fuente de verdad — Swagger)

```typescript
// PositionResponseDto — Respuesta del backend
{
  id: number;          // Ejemplo: 1
  uuid: string;        // Ejemplo: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"
  companyId: number;   // Ejemplo: 1
  name: string;        // Ejemplo: "Personal de Limpieza"
  description: string | null;  // Ejemplo: "Encargado de limpieza"
  isActive: boolean;   // Ejemplo: true
  createdAt: string;   // ISO 8601
  updatedAt: string;   // ISO 8601
}

// CreatePositionDto — POST /positions
{
  name: string;           // Requerido, maxLength: 100
  description?: string;   // Opcional, maxLength: 255
}

// UpdatePositionDto — PATCH /positions/:id
{
  name?: string;        // maxLength: 100
  description?: string; // maxLength: 255
  isActive?: boolean;
}
```

### Códigos de Error Relevantes

| Código          | Causa                                                      |
| :-------------- | :--------------------------------------------------------- |
| `409 Conflict`  | POST/PATCH: nombre duplicado dentro del Tenant             |
| `409 Conflict`  | DELETE: cargo tiene colaboradores asignados                |
| `404 Not Found` | GET/PATCH/DELETE: cargo no pertenece al Tenant o no existe |

---

## 3. Estructura de Archivos del Módulo

```
src/
├── @core/
│   └── types/
│       └── positions.types.ts           [NUEVO] Tipos globales Position
├── app/
│   └── (admin)/
│       └── configuraciones/
│           └── puestos/
│               ├── layout.tsx           [RSC] Breadcrumb + header de sección
│               ├── page.tsx             [RSC] Server fetch + render tabla
│               ├── loading.tsx          [Skeleton]
│               ├── error.tsx            ['use client'] Reset button
│               ├── nuevo/
│               │   └── page.tsx         [RSC] Wrapper formulario creación
│               ├── [id]/
│               │   └── editar/
│               │       └── page.tsx     [RSC] Wrapper formulario edición
│               ├── _components/
│               │   ├── PositionsTable.tsx        ['use client'] Tabla sortable
│               │   ├── PositionForm.tsx          ['use client'] RHF + Zod
│               │   ├── DeletePositionDialog.tsx  ['use client'] Confirm dialog
│               │   └── PositionStatusBadge.tsx   ['use client'] Badge activo/inactivo
│               ├── _actions/
│               │   ├── create-position.ts        [Server Action]
│               │   ├── update-position.ts        [Server Action]
│               │   ├── delete-position.ts        [Server Action]
│               │   └── get-positions.ts          [Server Action / RSC fetch helper]
│               ├── _hooks/
│               │   ├── use-positions.ts          [React Query — lista]
│               │   └── use-position.ts           [React Query — detalle]
│               └── _types/
│                   └── index.ts                  [Zod schemas + form types]
```

**Módulo Personal — cambios:**

```
src/app/(admin)/personal/
└── _hooks/
    └── use-active-positions.ts          [NUEVO] Hook para selector del formulario Staff
```

---

## 4. Tipos TypeScript y Esquemas Zod

### 4A. Tipos Globales — `src/@core/types/positions.types.ts`

```typescript
export interface Position {
  id: number;
  uuid: string;
  companyId: number;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PositionQueryParams {
  search?: string;
  isActive?: boolean;
}
```

### 4B. Schemas Zod Locales — `_types/index.ts`

```typescript
import { z } from "zod";

export const CreatePositionSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre del cargo es obligatorio")
    .max(100, "El nombre no puede superar los 100 caracteres")
    .trim(),
  description: z
    .string()
    .max(255, "La descripción no puede superar los 255 caracteres")
    .trim()
    .optional()
    .or(z.literal("")),
});

export const UpdatePositionSchema = CreatePositionSchema.extend({
  isActive: z.boolean().optional(),
}).partial();

export type CreatePositionFormData = z.infer<typeof CreatePositionSchema>;
export type UpdatePositionFormData = z.infer<typeof UpdatePositionSchema>;
```

---

## 5. Server Actions

### `_actions/create-position.ts`

```typescript
"use server";
import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { CreatePositionSchema, type CreatePositionFormData } from "../_types";

export async function createPosition(data: CreatePositionFormData) {
  const headers = await getAuthHeaders();
  const validated = CreatePositionSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }
  try {
    const res = await api.post("/positions", validated.data, { headers });
    revalidatePath("/configuraciones/puestos");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al crear el cargo");
  }
}
```

### `_actions/update-position.ts`

```typescript
"use server";
import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { UpdatePositionSchema, type UpdatePositionFormData } from "../_types";

export async function updatePosition(id: number, data: UpdatePositionFormData) {
  const headers = await getAuthHeaders();
  const validated = UpdatePositionSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }
  try {
    const res = await api.patch(`/positions/${id}`, validated.data, { headers });
    revalidatePath("/configuraciones/puestos");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al actualizar el cargo");
  }
}
```

### `_actions/delete-position.ts`

```typescript
"use server";
import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";

export async function deletePosition(id: number) {
  const headers = await getAuthHeaders();
  try {
    await api.delete(`/positions/${id}`, { headers });
    revalidatePath("/configuraciones/puestos");
    return { success: true };
  } catch (error) {
    // 409 = tiene colaboradores asignados — mostrar mensaje específico
    return handleActionError(error, "No se puede eliminar el cargo");
  }
}
```

### `_actions/get-positions.ts`

```typescript
"use server";
import { api, getAuthHeaders } from "@/lib";
import type { Position, PositionQueryParams } from "@/@core/types/positions.types";

export async function getPositions(params?: PositionQueryParams): Promise<Position[]> {
  const headers = await getAuthHeaders();
  const { data } = await api.get<Position[]>("/positions", { headers, params });
  return data;
}
```

---

## 6. React Query Hooks

### `_hooks/use-positions.ts`

```typescript
"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Position, PositionQueryParams } from "@/@core/types/positions.types";

export function usePositions(params?: PositionQueryParams) {
  return useQuery<Position[]>({
    queryKey: ["positions", params],
    queryFn: async () => {
      const { data } = await api.get<Position[]>("/positions", { params });
      return data;
    },
    staleTime: 60_000,
  });
}
```

### `_hooks/use-position.ts`

```typescript
"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Position } from "@/@core/types/positions.types";

export function usePosition(id: number) {
  return useQuery<Position>({
    queryKey: ["positions", id],
    queryFn: async () => {
      const { data } = await api.get<Position>(`/positions/${id}`);
      return data;
    },
    staleTime: 60_000,
    enabled: !!id,
  });
}
```

### `src/app/(admin)/personal/_hooks/use-active-positions.ts` _(nuevo)_

```typescript
"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Position } from "@/@core/types/positions.types";

/** Hook para el selector de cargos en el formulario de Staff — solo activos */
export function useActivePositions() {
  return useQuery<Position[]>({
    queryKey: ["positions", { isActive: true }],
    queryFn: async () => {
      const { data } = await api.get<Position[]>("/positions", {
        params: { isActive: true },
      });
      return data;
    },
    staleTime: 5 * 60_000, // 5 min — cambia poco
  });
}
```

---

## 7. Endpoints Consumidos por Componente

| Endpoint                   | Método   | Estrategia       | Componente                               |
| :------------------------- | :------- | :--------------- | :--------------------------------------- |
| `/positions`               | `GET`    | RSC server fetch | `page.tsx` (listado inicial)             |
| `/positions`               | `GET`    | React Query      | `PositionsTable.tsx` (filtros dinámicos) |
| `/positions/:id`           | `GET`    | React Query      | `[id]/editar/page.tsx`                   |
| `/positions`               | `POST`   | Server Action    | `create-position.ts`                     |
| `/positions/:id`           | `PATCH`  | Server Action    | `update-position.ts`                     |
| `/positions/:id`           | `DELETE` | Server Action    | `delete-position.ts`                     |
| `/positions?isActive=true` | `GET`    | React Query      | `use-active-positions.ts` (form Staff)   |

---

## 8. Reglas de Negocio a Implementar en el Frontend

| Regla                                             | Implementación                                                                                             |
| :------------------------------------------------ | :--------------------------------------------------------------------------------------------------------- |
| **409 en POST/PATCH** — nombre duplicado          | Capturar `error.response.status === 409`; mostrar toast "El cargo ya existe en tu organización"            |
| **409 en DELETE** — cargo con empleados asignados | `DeletePositionDialog` muestra alerta "Este cargo tiene colaboradores asignados. Desactivalo en su lugar." |
| **Filtrar solo activos** en selector Staff        | `useActivePositions()` pasa `isActive: true`; nunca muestra inactivos en el form de Staff                  |
| **Selector Staff — positionId**                   | Formulario Staff envía `positionId: number` en lugar de `position: string`                                 |

---

## 9. Actualización del Tipo `StaffMember` (Breaking Change Pendiente)

> **Nota:** Esta actualización se aplica cuando el backend libere la migración de la columna `position` a `positionId`.

```typescript
// src/@core/types/staff.types.ts — cambio pendiente
export interface StaffMember {
  // ...
  // ANTES:  position: string;
  // DESPUÉS:
  positionId: number | null;
  position?: Position; // Relación embebida (si el backend la incluye)
  // ...
}
```

---

## 10. Accesos y Permisos

- **Lectura del catálogo:** Todos los usuarios autenticados (para el selector en form Staff).
- **CRUD de cargos:** Solo `TENANT_ADMIN` y `MANAGER`.
- **Navegación:** La sección "Puestos" se añade al menú de `(admin)/configuraciones/`.

---

## 11. Plan de Implementación

### Tarea 1 — Contratos y Tipos ✅ COMPLETADO

- [x] `src/@core/types/positions.types.ts` — interfaces `Position`, `PositionQueryParams`, `CreatePositionDto`, `UpdatePositionDto`
- [x] Exportar desde `src/@core/index.ts`
- [x] `src/app/(admin)/configuraciones/puestos/_types/index.ts` — Zod schemas + tipos inferidos

### Tarea 2 — Server Actions ✅ COMPLETADO

- [x] `_actions/get-positions.ts`
- [x] `_actions/get-position.ts`
- [x] `_actions/create-position.ts`
- [x] `_actions/update-position.ts`
- [x] `_actions/delete-position.ts`
- [x] `_actions/index.ts`

### Tarea 3 — React Query Hooks ✅ COMPLETADO

- [x] `_hooks/use-positions.ts`
- [x] `_hooks/use-position.ts`
- [x] `src/app/(admin)/personal/_hooks/use-active-positions.ts`

### Tarea 4 — Componentes Client ✅ COMPLETADO

- [x] `_components/PositionStatusBadge.tsx` — Badge visual ACTIVO / INACTIVO
- [x] `_components/PositionsTable.tsx` — Tabla: Nombre, Estado, Acciones
- [x] `_components/PositionForm.tsx` — Form RHF+Zod: `name`, `description`, `isActive` (switch — solo edición)
- [x] `_components/DeletePositionDialog.tsx` — Modal confirm + manejo especial 409

### Tarea 5 — Páginas RSC ✅ COMPLETADO

- [x] `layout.tsx` — breadcrumb "Configuraciones > Puestos"
- [x] `page.tsx` — server fetch inicial + `<PositionsTable />`
- [x] `loading.tsx` — skeleton de tabla
- [x] `error.tsx` — reset button
- [x] `nuevo/page.tsx` — wrapper `<PositionForm mode="create" />`
- [x] `[id]/editar/page.tsx` — server fetch + `<PositionForm mode="edit" />`

### Tarea 6 — Integración con Staff ✅ COMPLETADO

- [x] Reemplazar `<Input name="position">` por `<Select>` en `StaffForm.tsx` usando `useActivePositions()`
- [x] Actualizar `StaffMemberSchema` en `personal/_types/index.ts`: `positionId: z.number()` y `position: z.string()`

### Tarea 7 — Navegación (Sidebar) ✅ COMPLETADO

- [x] Reemplazar ítem `"Profesionales" → /configuraciones/profesionales` por `"Puestos / Cargos" → /configuraciones/puestos` en [`modules-registry.ts`](file:///c:/Users/fedel/Next/vyma_frontend/src/@core/config/modules-registry.ts)

```typescript
// modules-registry.ts — CompanyModule.SERVICES.items
items: [
  { title: "Servicios", url: "/configuraciones/servicios" },
  { title: "Puestos / Cargos", url: "/configuraciones/puestos" }, // ← reemplaza "Profesionales"
],
```

---

## 12. Verificación

- [x] GET `/positions` en Tenant nuevo → tabla muestra estado vacío con CTA "Crear primer cargo"
- [x] POST con nombre duplicado → toast 409 visible
- [x] DELETE con colaboradores asignados → dialog muestra alternativa de desactivar
- [x] Selector Staff solo muestra cargos `isActive: true`
- [x] La sección "Puestos" aparece en el menú de Configuraciones
- [x] TypeScript check y `npm run build` exitoso con 0 errores.
