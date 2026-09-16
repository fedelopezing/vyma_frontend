# RFC-010: Admin — Módulo de Servicios (Services)

**Fecha:** 2026-09-14
**Autor:** Frontend Tech Lead
**RFC Backend Referencia:** [RFC-023-service-establishment-assignment.md](file:///c:/Users/fedel/Next/vyma_frontend/docs/Backend/RFC-023-service-establishment-assignment.md)
**Estado:** Borrador
**Próximo paso:** `/develop-module`

---

## 1. Contexto y Objetivos

Implementar el módulo de **Servicios** en el Admin Next.js. De acuerdo con el rediseño establecido en el RFC-023 del backend, los servicios **no se asignan directamente a los establecimientos mediante una tabla intermedia genérica**.
En su lugar, los servicios operan como un catálogo base del Tenant, y luego se relacionan mediante:

1. **Contratos (Recurrentes):** El servicio se asigna al momento de crear un contrato para un cliente corporativo (actuando como el "Plan" contratado, con un precio sugerido que puede ser sobreescrito).
2. **Agendamientos (Puntuales):** El servicio se asocia a un turno único (a implementarse en el futuro módulo Scheduling).

### Impacto en el frontend

- **Nueva sección de configuración:** `(admin)/configuraciones/servicios/` — CRUD completo del catálogo de servicios propios del Tenant.
- **Preparación para Contratos:** El catálogo que aquí se cree será consumido posteriormente por el formulario de creación de Contratos (`CreateContractDto.serviceId`).

---

## 2. Contrato de la API (Sincronizado desde Swagger)

**Base URL:** `/api/v1/services` | Requiere `Bearer` JWT | Roles: `TENANT_ADMIN` / `MANAGER`

### Endpoints

| Método   | Path            | Operación                   | Body / Params          |
| :------- | :-------------- | :-------------------------- | :--------------------- |
| `GET`    | `/services`     | Listar servicios del Tenant | Query: `name?: string` |
| `POST`   | `/services`     | Crear servicio              | `CreateServiceDto`     |
| `GET`    | `/services/:id` | Obtener por ID              | Path: `id: string`     |
| `PATCH`  | `/services/:id` | Actualizar servicio         | `UpdateServiceDto`     |
| `DELETE` | `/services/:id` | Eliminar servicio           | Path: `id: string`     |

### DTOs del Backend (fuente de verdad — Swagger)

```typescript
// CreateServiceDto — POST /services
{
  name: string;             // Ejemplo: "Limpieza de Alfombras"
  description: string;      // Ejemplo: "Limpieza profunda..."
  durationMinutes: number;  // Ejemplo: 60
  price: number;            // Ejemplo: 150000 (Monto base)
}

// UpdateServiceDto — PATCH /services/:id
{
  name?: string;
  description?: string;
  durationMinutes?: number;
  price?: number;
}
```

### Códigos de Error Relevantes

| Código         | Causa                                                                                                                                     |
| :------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| `409 Conflict` | POST/PATCH: Ya existe un servicio con el mismo nombre para este Tenant (restricción BD `UNIQUE(companyId, name)` introducida en RFC-023). |
| `409 Conflict` | DELETE: No se puede eliminar el servicio porque está vinculado a un contrato existente (Restricción BD `ON DELETE RESTRICT`).             |

---

## 3. Estructura de Archivos del Módulo

```
src/
├── @core/
│   └── types/
│       └── services.types.ts            [MODIFICADO] Sincronizado
├── app/
│   └── (admin)/
│       └── configuraciones/
│           └── servicios/
│               ├── layout.tsx           [RSC] Breadcrumb + header
│               ├── page.tsx             [RSC] Server fetch + render tabla
│               ├── loading.tsx          [Skeleton]
│               ├── error.tsx            ['use client'] Reset button
│               ├── nuevo/
│               │   └── page.tsx         [RSC] Wrapper formulario creación
│               ├── [id]/
│               │   └── editar/
│               │       └── page.tsx     [RSC] Wrapper formulario edición
│               ├── _components/
│               │   ├── ServicesTable.tsx         ['use client'] Tabla
│               │   ├── ServiceForm.tsx           ['use client'] RHF + Zod
│               │   ├── DeleteServiceDialog.tsx   ['use client'] Confirm dialog
│               │   └── ServiceStatusBadge.tsx    ['use client'] Badge activo/inactivo
│               ├── _actions/
│               │   ├── create-service.ts         [Server Action]
│               │   ├── update-service.ts         [Server Action]
│               │   ├── delete-service.ts         [Server Action]
│               │   └── get-services.ts           [Server Action]
│               ├── _hooks/
│               │   ├── use-services.ts           [React Query — lista]
│               │   └── use-service.ts            [React Query — detalle]
│               └── _types/
│                   └── index.ts                  [Zod schemas]
```

---

## 4. Tipos TypeScript y Esquemas Zod

### 4A. Tipos Globales — `src/@core/types/services.types.ts` (Ya sincronizado)

```typescript
export type Service = {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export interface ServiceQueryParams {
  name?: string;
  isActive?: boolean;
}
```

### 4B. Schemas Zod Locales — `_types/index.ts`

```typescript
import { z } from "zod";

export const CreateServiceSchema = z.object({
  name: z.string().min(1, "El nombre del servicio es obligatorio").trim(),
  description: z.string().min(1, "La descripción es obligatoria").trim(),
  durationMinutes: z
    .number({ invalid_type_error: "Debe ser un número" })
    .int("Debe ser un número entero")
    .positive("Debe ser mayor a 0"),
  price: z
    .number({ invalid_type_error: "Debe ser un número" })
    .nonnegative("El precio no puede ser negativo"),
});

export const UpdateServiceSchema = CreateServiceSchema.extend({
  isActive: z.boolean().optional(),
}).partial();

export type CreateServiceFormData = z.infer<typeof CreateServiceSchema>;
export type UpdateServiceFormData = z.infer<typeof UpdateServiceSchema>;
```

---

## 5. Server Actions

### `_actions/create-service.ts`

```typescript
"use server";
import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { CreateServiceSchema, type CreateServiceFormData } from "../_types";

export async function createService(data: CreateServiceFormData) {
  const headers = await getAuthHeaders();
  const validated = CreateServiceSchema.safeParse(data);
  if (!validated.success) return { success: false, errors: validated.error.flatten().fieldErrors };

  try {
    const res = await api.post("/services", validated.data, { headers });
    revalidatePath("/configuraciones/servicios");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al crear el servicio");
  }
}
```

### `_actions/delete-service.ts`

```typescript
"use server";
import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";

export async function deleteService(id: string) {
  const headers = await getAuthHeaders();
  try {
    await api.delete(`/services/${id}`, { headers });
    revalidatePath("/configuraciones/servicios");
    return { success: true };
  } catch (error) {
    // 409: Relacionado a un contrato
    return handleActionError(
      error,
      "No se puede eliminar el servicio porque está vinculado a contratos activos.",
    );
  }
}
```

---

## 6. React Query Hooks

### `_hooks/use-services.ts`

```typescript
"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Service, ServiceQueryParams } from "@/@core/types/services.types";

export function useServices(params?: ServiceQueryParams) {
  return useQuery<Service[]>({
    queryKey: ["services", params],
    queryFn: async () => {
      const { data } = await api.get<Service[]>("/services", { params });
      return data;
    },
    staleTime: 60_000,
  });
}
```

---

## 7. Endpoints Consumidos por Componente

| Endpoint        | Método   | Estrategia       | Componente             |
| :-------------- | :------- | :--------------- | :--------------------- |
| `/services`     | `GET`    | RSC server fetch | `page.tsx` (listado)   |
| `/services`     | `GET`    | React Query      | `ServicesTable.tsx`    |
| `/services/:id` | `GET`    | React Query      | `[id]/editar/page.tsx` |
| `/services`     | `POST`   | Server Action    | `create-service.ts`    |
| `/services/:id` | `PATCH`  | Server Action    | `update-service.ts`    |
| `/services/:id` | `DELETE` | Server Action    | `delete-service.ts`    |

---

## 8. Reglas de Negocio a Implementar en el Frontend

| Regla                           | Implementación                                                                                                                                                              |
| :------------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **409 Duplicado (POST/PATCH)**  | Por RFC-023, la BD tiene `UNIQUE(companyId, name)`. Si el API devuelve 409, el `handleActionError` mostrará un toast indicando que el servicio ya existe.                   |
| **409 Eliminación Restringida** | Un servicio con contratos asignados no puede borrarse (`ON DELETE RESTRICT`). `DeleteServiceDialog` alertará al usuario si ocurre un error 409 y sugerirá la desactivación. |
| **Manejo de Precios (Formato)** | El componente `ServiceForm` debe asegurar que `price` se maneje numéricamente y usar formateo de moneda en la `ServicesTable`.                                              |

---

## 9. Plan de Implementación

### Tarea 1 — Tipos y Schemas

- [x] Tipos exportados en `@core/types/services.types.ts`
- [ ] `src/app/(admin)/configuraciones/servicios/_types/index.ts` — Zod schemas (`CreateServiceSchema`, `UpdateServiceSchema`).

### Tarea 2 — Server Actions

- [ ] `_actions/get-services.ts`
- [ ] `_actions/create-service.ts`
- [ ] `_actions/update-service.ts`
- [ ] `_actions/delete-service.ts`

### Tarea 3 — React Query Hooks

- [ ] `_hooks/use-services.ts`
- [ ] `_hooks/use-service.ts`

### Tarea 4 — Componentes Client

- [ ] `_components/ServiceStatusBadge.tsx`
- [ ] `_components/ServicesTable.tsx` — Columnas: Nombre, Duración, Precio Base, Estado, Acciones
- [ ] `_components/ServiceForm.tsx`
- [ ] `_components/DeleteServiceDialog.tsx`

### Tarea 5 — Páginas RSC

- [ ] `layout.tsx` — breadcrumb
- [ ] `page.tsx`
- [ ] `loading.tsx` y `error.tsx`
- [ ] `nuevo/page.tsx`
- [ ] `[id]/editar/page.tsx`

### Tarea 6 — Navegación

- [ ] Asegurar que el ítem "Servicios" existe y navega correctamente en el menú de configuraciones (Módulo Registry).

---

## 10. Verificación Posterior

- [ ] Validar formato de moneda en el listado de servicios.
- [ ] Probar crear dos servicios con el mismo nombre y confirmar captura del 409.
- [ ] Probar eliminación y verificar el diálogo/mensaje de confirmación.
