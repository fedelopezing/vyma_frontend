# RFC-011: Admin — Módulo de Agendamiento y Reservas (Reservations)

**Fecha:** 2026-09-17
**Autor:** Frontend Tech Lead
**PRD de Referencia:** PRD-agendamiento-reserva.md
**Estado:** Borrador
**Próximo paso:** `/develop-module`

---

## 1. Contexto y Objetivos

Implementar el módulo de **Agendamiento y Reservas** en el Admin Next.js. Este módulo actúa como el **núcleo operativo** del SaaS Multi-Tenant: permite crear, asignar personal, reprogramar, transicionar estados y auditar tarifas de reservas de servicio bajo un estricto esquema RBAC y aislamiento por `tenant_id`.

### Impacto en el Admin

- **Nueva sección operativa:** `(admin)/reservas/` — listado con filtros avanzados, detalle con máquina de estados y panel de auditoría de tarifas.
- **Flujo de creación:** `nueva/` — wizard de 3 pasos (Servicio → Cliente/Establecimiento → Confirmación horaria).
- **Detalle + Acciones contextuales:** `[id]/` — asignación de personal, cambio de estado, override de precio, reprogramación.
- **Disponibilidad:** consulta en tiempo real de colaboradores elegibles antes de la asignación.

---

## 2. Contrato de la API (Sincronizado desde Swagger)

**Base URL:** `/api/v1/reservations` | Requiere `Bearer` JWT | Roles: `TENANT_ADMIN`, `MANAGER`, `OPERATOR`

### 2.1 Endpoints

| Método   | Path                                  | Operación                          | Body / Params                   |
| :------- | :------------------------------------ | :--------------------------------- | :------------------------------ |
| `POST`   | `/reservations`                       | Crear reserva (estado `DRAFT`)     | `CreateReservationDto`          |
| `GET`    | `/reservations`                       | Listar reservas paginadas          | Query filters                   |
| `GET`    | `/reservations/availability`          | Consultar disponibilidad de staff  | `serviceId`, `startAt`, `endAt` |
| `GET`    | `/reservations/{id}`                  | Obtener detalle de reserva         | Path: `id: UUID`                |
| `DELETE` | `/reservations/{id}`                  | Eliminar (soft delete, solo DRAFT) | Path: `id: UUID`                |
| `PATCH`  | `/reservations/{id}/assign-staff`     | Asignar/reemplazar personal        | `AssignStaffDto`                |
| `GET`    | `/reservations/{id}/audit`            | Historial inmutable de tarifas     | Path: `id: UUID`                |
| `PATCH`  | `/reservations/{id}/price-override`   | Override de precio con auditoría   | `PriceOverrideDto`              |
| `PATCH`  | `/reservations/{id}/reschedule`       | Reprogramar con revalidación       | `RescheduleDto`                 |
| `PATCH`  | `/reservations/{id}/status`           | Transición de estado (FSM)         | `TransitionStatusDto`           |

### 2.2 DTOs del Backend (fuente de verdad — Swagger)

```typescript
// POST /reservations
interface CreateReservationDto {
  serviceId: number;
  clientId: string;              // UUID
  establishmentId?: string;      // UUID opcional — Field Service
  scheduledAt: string;           // ISO 8601
  scheduledEndAt?: string;       // ISO 8601 opcional
  technicalSpecs?: Record<string, unknown>;
}

// PATCH /reservations/{id}/assign-staff
interface AssignStaffDto {
  staffAssignments: Array<{
    staffMemberId: number;
    assignmentRole: 'LEAD' | 'SUPPORT';
  }>;
}

// PATCH /reservations/{id}/price-override
interface PriceOverrideDto {
  newPrice: number;
  motive: 'COMMERCIAL' | 'URGENCY' | 'LOGISTICS' | 'STATUS';
  notes?: string;
}

// PATCH /reservations/{id}/reschedule
interface RescheduleDto {
  scheduledAt: string;           // ISO 8601
  scheduledEndAt?: string;       // ISO 8601 opcional
}

// PATCH /reservations/{id}/status
interface TransitionStatusDto {
  newStatus: ReservationStatus;
  cancellationReason?: string;   // Obligatorio si newStatus = 'CANCELLED'
  checkinLat?: number;
  checkinLng?: number;
}

// GET /reservations — Query Params
interface ListReservationsQuery {
  page?: number;          // default: 1
  limit?: number;         // default: 20, max: 100
  status?: ReservationStatus;
  clientId?: string;
  serviceId?: number;
  staffMemberId?: number;
  scheduledAtFrom?: string;   // ISO 8601
  scheduledAtTo?: string;     // ISO 8601
}
```

### 2.3 Response Principal (`ReservationResponseDto`)

```typescript
interface ReservationResponseDto {
  id: string;               // UUID
  publicRef: string;        // "RES-2026-0001"
  companyId: number;
  service: { id: number; name: string; durationMinutes: number };
  client: { id: string; businessName: string; ruc: string };
  establishment: { id: string; name: string; address: { street: string; number: string } } | null;
  basePrice: number;
  effectivePrice: number;
  currency: string;         // "PYG" | "USD"
  status: ReservationStatus;
  scheduledAt: string;
  scheduledEndAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  cancellationReason: string | null;
  technicalSpecs: Record<string, unknown> | null;
  checkinLat: number | null;
  checkinLng: number | null;
  staffAssignments: AssignedStaffDto[];
  createdAt: string;
  updatedAt: string;
}

// GET /reservations/{id}/audit
interface ReservationPriceOverrideAuditDto {
  id: string;
  priceBefore: number;
  priceAfter: number;
  motive: PriceOverrideMotive;
  notes: string | null;
  performedByUserId: number;
  createdAt: string;
}
```

### 2.4 Máquina de Estados

```
DRAFT → CONFIRMED → EN_ROUTE → IN_PROGRESS → COMPLETED
  ↓          ↓           ↓           ↓
CANCELLED  CANCELLED  CANCELLED  CANCELLED
[CUALQUIERA] → RESCHEDULED (con revalidación de disponibilidad)
```

| Estado          | Label Admin    | Acciones Disponibles en Admin                     |
| :-------------- | :------------- | :------------------------------------------------ |
| `DRAFT`         | Borrador       | Asignar staff, Eliminar, Reprogramar, Cancelar    |
| `CONFIRMED`     | Confirmada     | En Camino, Reprogramar, Cancelar                  |
| `EN_ROUTE`      | En Camino      | En Ejecución                                      |
| `IN_PROGRESS`   | En Ejecución   | Completar, Cancelar                               |
| `COMPLETED`     | Completada     | Solo lectura + Auditoría                          |
| `RESCHEDULED`   | Reprogramada   | Ver historial                                     |
| `CANCELLED`     | Cancelada      | Solo lectura                                      |

### 2.5 Códigos de Error Relevantes

| Código | Causa                                                              |
| :----- | :----------------------------------------------------------------- |
| `400`  | Transición de estado inválida / rango de fechas inválido           |
| `404`  | Reserva o recurso no encontrado                                    |
| `409`  | Solapamiento de horario del staff / reserva no en estado DRAFT     |
| `422`  | Incumplimiento IPS/MTESS/posición (hard constraint)                |

---

## 3. Tipos TypeScript y Esquemas Zod

### 3.1 Tipos Globales

**Archivo:** `src/@core/types/reservations.types.ts`

```typescript
export type ReservationStatus =
  | 'DRAFT' | 'CONFIRMED' | 'EN_ROUTE' | 'IN_PROGRESS'
  | 'COMPLETED' | 'RESCHEDULED' | 'CANCELLED';

export type PriceOverrideMotive = 'COMMERCIAL' | 'URGENCY' | 'LOGISTICS' | 'STATUS';
export type StaffAssignmentRole = 'LEAD' | 'SUPPORT';

export interface AssignedStaffDto { staffMemberId: number; assignmentRole: StaffAssignmentRole; }

export interface Reservation {
  id: string;
  publicRef: string;
  companyId: number;
  service: { id: number; name: string; durationMinutes: number };
  client: { id: string; businessName: string; ruc: string };
  establishment: { id: string; name: string; address: { street: string; number: string } } | null;
  basePrice: number;
  effectivePrice: number;
  currency: string;
  status: ReservationStatus;
  scheduledAt: string;
  scheduledEndAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  cancellationReason: string | null;
  technicalSpecs: Record<string, unknown> | null;
  checkinLat: number | null;
  checkinLng: number | null;
  staffAssignments: AssignedStaffDto[];
  createdAt: string;
  updatedAt: string;
}

export interface ReservationPriceAudit {
  id: string;
  priceBefore: number;
  priceAfter: number;
  motive: PriceOverrideMotive;
  notes: string | null;
  performedByUserId: number;
  createdAt: string;
}

export interface PaginatedReservations {
  data: Reservation[];
  total: number;
  page: number;
  limit: number;
}
```

### 3.2 Esquemas Zod Locales

**Archivo:** `src/app/(admin)/reservas/_types/index.ts`

```typescript
import { z } from 'zod';

export const RESERVATION_STATUSES = [
  'DRAFT','CONFIRMED','EN_ROUTE','IN_PROGRESS','COMPLETED','RESCHEDULED','CANCELLED'
] as const;

export const PRICE_OVERRIDE_MOTIVES = ['COMMERCIAL','URGENCY','LOGISTICS','STATUS'] as const;
export const STAFF_ROLES = ['LEAD','SUPPORT'] as const;

export const CreateReservationSchema = z.object({
  serviceId: z.coerce.number().int().positive('El servicio es obligatorio'),
  clientId: z.string().uuid('Selecciona un cliente válido'),
  establishmentId: z.string().uuid().optional(),
  scheduledAt: z.string().datetime({ message: 'Fecha y hora de inicio requeridas' }),
  scheduledEndAt: z.string().datetime().optional(),
  technicalSpecs: z.record(z.unknown()).optional(),
});

export const AssignStaffSchema = z.object({
  staffAssignments: z.array(z.object({
    staffMemberId: z.coerce.number().int().positive(),
    assignmentRole: z.enum(STAFF_ROLES),
  })).min(1, 'Debe asignar al menos un colaborador'),
});

export const PriceOverrideSchema = z.object({
  newPrice: z.coerce.number().nonnegative('El precio no puede ser negativo'),
  motive: z.enum(PRICE_OVERRIDE_MOTIVES, { required_error: 'Selecciona un motivo' }),
  notes: z.string().max(500).optional(),
});

export const RescheduleSchema = z.object({
  scheduledAt: z.string().datetime({ message: 'Fecha de inicio requerida' }),
  scheduledEndAt: z.string().datetime().optional(),
});

export const TransitionStatusSchema = z.object({
  newStatus: z.enum(RESERVATION_STATUSES),
  cancellationReason: z.string().min(5, 'Indica el motivo de cancelación').optional(),
  checkinLat: z.number().optional(),
  checkinLng: z.number().optional(),
}).refine(
  (d) => d.newStatus !== 'CANCELLED' || !!d.cancellationReason,
  { message: 'El motivo de cancelación es obligatorio', path: ['cancellationReason'] }
);

export type CreateReservationFormData = z.infer<typeof CreateReservationSchema>;
export type AssignStaffFormData = z.infer<typeof AssignStaffSchema>;
export type PriceOverrideFormData = z.infer<typeof PriceOverrideSchema>;
export type RescheduleFormData = z.infer<typeof RescheduleSchema>;
export type TransitionStatusFormData = z.infer<typeof TransitionStatusSchema>;
```

---

## 4. Estructura de Archivos del Módulo

```
src/
├── @core/types/
│   └── reservations.types.ts              [NUEVO]
├── app/(admin)/reservas/
│   ├── layout.tsx                         [RSC] Breadcrumb + header
│   ├── page.tsx                           [RSC] Listado paginado
│   ├── loading.tsx                        Skeleton listado
│   ├── error.tsx                          ['use client'] Error boundary
│   ├── nueva/
│   │   └── page.tsx                       [RSC] Wizard wrapper
│   ├── [id]/
│   │   ├── page.tsx                       [RSC] Detalle + panel acciones
│   │   ├── loading.tsx                    Skeleton detalle
│   │   └── reprogramar/page.tsx           [RSC] Form reprogramación
│   ├── _actions/
│   │   ├── create-reservation.ts          [Server Action]
│   │   ├── delete-reservation.ts          [Server Action]
│   │   ├── assign-staff.ts                [Server Action]
│   │   ├── price-override.ts              [Server Action]
│   │   ├── reschedule.ts                  [Server Action]
│   │   ├── transition-status.ts           [Server Action]
│   │   ├── get-reservation.ts             Server fetch
│   │   └── get-reservations.ts            Server fetch
│   ├── _components/
│   │   ├── ReservationsTable.tsx          ['use client'] Filtros + paginación
│   │   ├── ReservationStatusBadge.tsx     Badge semántico por estado
│   │   ├── CreateReservationWizard.tsx    ['use client'] Wizard 3 pasos
│   │   ├── AvailabilityPicker.tsx         ['use client'] Staff disponible
│   │   ├── StatusTransitionPanel.tsx      ['use client'] Panel FSM
│   │   ├── AssignStaffDialog.tsx          ['use client'] Dialog asignación
│   │   ├── PriceOverrideDialog.tsx        ['use client'] Dialog override
│   │   ├── PriceAuditTimeline.tsx         ['use client'] Timeline auditoría
│   │   └── RescheduleForm.tsx             ['use client'] Form reprogramación
│   ├── _hooks/
│   │   ├── use-reservations.ts            RQ: listado paginado
│   │   ├── use-reservation.ts             RQ: detalle por ID
│   │   ├── use-availability.ts            RQ: disponibilidad staff
│   │   └── use-reservation-audit.ts       RQ: historial precios
│   ├── _types/
│   │   └── index.ts                       [NUEVO] Zod schemas + types
│   └── _metadata/
│       └── get-reservation-metadata.ts    Metadata dinámica
```

---

## 5. Diseño UI/UX — Arquetipos de Pantalla

### 5.1 Listado (`/reservas`)

- Tabla con columnas: **Referencia** (`font-mono`), **Servicio**, **Cliente** (con RUC sublínea), **Fecha** (`date-fns` locale es), **Estado** (`ReservationStatusBadge`), **Precio** (formateado PYG/USD), **Acciones** (dropdown contextual).
- Toolbar: filtros por `status` (Select), rango de fechas (DatePicker), cliente, servicio.
- Paginación inferior + indicador total.
- **Empty state:** ilustración + CTA "Crear primera reserva".

### 5.2 Wizard de Creación (`/reservas/nueva`)

```
[Paso 1: Servicio] → [Paso 2: Cliente & Establecimiento] → [Paso 3: Fecha & Confirmación]
```

| Paso | Campos                                                   | Validación                |
| :--- | :------------------------------------------------------- | :------------------------ |
| 1    | `serviceId` (Select catálogo) + resumen (precio, duración) | Obligatorio             |
| 2    | `clientId` (Autocomplete), `establishmentId` (opcional)  | Cliente obligatorio       |
| 3    | `scheduledAt` + `scheduledEndAt` + `technicalSpecs`     | Fecha futura obligatoria  |

**Paso 3 bonus:** Panel "Disponibilidad en tiempo real" consulta `/availability` con debounce al cambiar fechas.

### 5.3 Detalle (`/reservas/[id]`) — Layout 2 columnas (70%/30%)

**Columna Izquierda:**
- Card info principal (servicio, cliente, establecimiento, precios).
- Card staff asignado + botón "Reasignar" → `AssignStaffDialog`.
- `PriceAuditTimeline` — siempre visible.

**Columna Derecha — `StatusTransitionPanel`:**
- Badge prominente del estado.
- Botones de transición según FSM (solo opciones válidas).
- Botón "Ajustar Precio" en estados no terminales → `PriceOverrideDialog`.

### 5.4 Paleta Semántica de Estados

| Estado        | Color                                       |
| :------------ | :------------------------------------------ |
| `DRAFT`       | `bg-muted text-muted-foreground` (gris)     |
| `CONFIRMED`   | `bg-blue-500/15 text-blue-400`              |
| `EN_ROUTE`    | `bg-amber-500/15 text-amber-400`            |
| `IN_PROGRESS` | `bg-primary/15 text-primary`               |
| `COMPLETED`   | `bg-emerald-500/15 text-emerald-400`        |
| `RESCHEDULED` | `bg-violet-500/15 text-violet-400`          |
| `CANCELLED`   | `bg-red-500/15 text-red-400`               |

---

## 6. Patrones de Server Actions

```typescript
// Patrón base — todos los actions siguen este template
'use server';
import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation'; // ⚠️ OBLIGATORIO
import { api } from '@/@core/lib/api';

export async function createReservation(data: CreateReservationDto) {
  try {
    const res = await api.post('/reservations', data);
    revalidatePath('/reservas');
    return { success: true, data: res.data };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: 'No se pudo crear la reserva.' };
  }
}
```

---

## 7. Plan de Implementación

### Tarea 1: Tipos y Contratos ⟨30 min⟩
- [ ] `src/@core/types/reservations.types.ts`
- [ ] `src/app/(admin)/reservas/_types/index.ts`
- [ ] Exportar desde `src/@core/index.ts`

### Tarea 2: Server Actions ⟨45 min⟩
- [ ] `get-reservations.ts`, `get-reservation.ts`
- [ ] `create-reservation.ts`, `delete-reservation.ts`
- [ ] `assign-staff.ts`, `price-override.ts`
- [ ] `reschedule.ts`, `transition-status.ts`

### Tarea 3: React Query Hooks ⟨30 min⟩
- [ ] `use-reservations.ts` — `placeholderData: (prev) => prev` para transiciones suaves
- [ ] `use-reservation.ts`
- [ ] `use-availability.ts` — `staleTime: 30_000`, `enabled: !!serviceId && !!startAt && !!endAt`
- [ ] `use-reservation-audit.ts` — `staleTime: Infinity` (datos inmutables)

### Tarea 4: Componentes Client ⟨3–4 h⟩
- [ ] `ReservationStatusBadge.tsx`
- [ ] `ReservationsTable.tsx`
- [ ] `CreateReservationWizard.tsx` + `AvailabilityPicker.tsx`
- [ ] `StatusTransitionPanel.tsx`
- [ ] `AssignStaffDialog.tsx`, `PriceOverrideDialog.tsx`
- [ ] `PriceAuditTimeline.tsx`, `RescheduleForm.tsx`

### Tarea 5: Páginas RSC ⟨1 h⟩
- [ ] `layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`
- [ ] `nueva/page.tsx`
- [ ] `[id]/page.tsx`, `[id]/loading.tsx`
- [ ] `[id]/reprogramar/page.tsx`

### Tarea 6: Metadata ⟨15 min⟩
- [ ] `_metadata/get-reservation-metadata.ts`

### Tarea 7: Navegación ⟨15 min⟩
- [ ] Agregar "Reservas" en `app-sidebar.tsx`

---

## 8. Riesgos y Decisiones de Diseño

| Riesgo                       | Mitigación                                                                    |
| :--------------------------- | :---------------------------------------------------------------------------- |
| Complejidad del wizard       | Custom `useMultiStepForm` hook para gestionar estado entre pasos               |
| Stale data en disponibilidad | `staleTime: 30_000` + botón "Actualizar disponibilidad"                        |
| Error 422 IPS/MTESS          | Toast prominente con mensaje específico del backend + highlight del colaborador |
| Máquina de estados en UI     | `VALID_TRANSITIONS` map centralizado para evitar condicionales anidados         |
| GPS checkin (Field Service)  | Fase 2 (Mobile App); en Admin solo campos de coords opcionales                 |
