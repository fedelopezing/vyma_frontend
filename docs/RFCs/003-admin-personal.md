# RFC-003: Módulo de Gestión de Personal — Admin Next.js 15

- **Estado:** Propuesto (Draft)
- **Fecha:** 2026-08-06
- **Autor:** Frontend Tech Lead (Agente AI)
- **PRD de Referencia:** [`docs/PRDs/PRD-modulo-personal.md`](../PRDs/PRD-modulo-personal.md)
- **Backend RFC:** [`docs/Backend/RFC-012-modulo-personal.md`](../Backend/RFC-012-modulo-personal.md)
- **Ruta del Módulo:** `src/app/(admin)/personal/`
- **Próximo paso:** `/develop-module`

---

## 1. Resumen Ejecutivo

Este RFC define la arquitectura técnica del frontend para el **Módulo de Gestión de Personal (MVP — Fase 1)**. Permite a usuarios con rol `ADMIN` o `MANAGER` crear, visualizar, editar y gestionar el legajo digital de colaboradores de limpieza (datos biográficos, laborales, salariales y bancarios).

El alcance del **MVP** es el CRUD completo de `StaffMember`, alineado con el backend RFC-012 Fase 1. Fases de asistencia, cómputo de horas e integraciones gubernamentales (IPS/MTESS) se documentan como roadmap.

---

## 2. Hoja de Ruta (Alineada con Backend RFC-012)

```mermaid
graph TD
    subgraph Fase1["Fase 1 — MVP (Este RFC)"]
        F1A["CRUD Legajo StaffMember"]
        F1B["Filtros: nombre, CI, estado, sucursal"]
        F1C["Cambio de estado ACTIVE/INACTIVE/ON_LEAVE/TERMINATED"]
        F1D["Datos salariales y bancarios"]
        F1E["Carga de documentos (POST /media/upload - CI, Contratos, SET)"]
    end
    subgraph Fase2["Fase 2 — Control Operativo"]
        F2A["Vista de Asistencia y Horarios"]
        F2B["Dashboard de horas trabajadas"]
        F2C["Pre-liquidación (IPS 9% / Patronal 16.5%)"]
        F2D["Alertas 48hs Altas/Bajas"]
    end
    subgraph Fase3["Fase 3 — Exportaciones Legales"]
        F3A["Exportador REI IPS (.txt)"]
        F3B["Planillas REGOBPAT (MTESS)"]
        F3C["Dispersión bancaria CSV/TXT"]
    end
    Fase1 --> Fase2 --> Fase3
```

---

## 3. Estructura de Archivos del Módulo

```
src/app/(admin)/personal/
├── layout.tsx                    [RSC] breadcrumb + nav del módulo
├── page.tsx                      [RSC] fetch inicial + render tabla
├── loading.tsx                   [Skeleton] tabla en carga
├── error.tsx                     ['use client'] botón de reset
├── [id]/
│   ├── page.tsx                  [RSC] vista detalle del legajo
│   └── edit/
│       └── page.tsx              [RSC] wrapper formulario de edición
├── nuevo/
│   └── page.tsx                  [RSC] wrapper formulario de creación
├── _components/
│   ├── StaffTable.tsx            ['use client'] tabla sortable con filtros
│   ├── StaffForm.tsx             ['use client'] RHF + Zod multi-sección
│   ├── StaffStatusBadge.tsx      [RSC] badge visual por estado
│   ├── StaffDetailCard.tsx       ['use client'] tarjeta de detalle legajo
│   ├── DeleteStaffDialog.tsx     ['use client'] AlertDialog confirm
│   ├── StaffStatusDialog.tsx     ['use client'] Dialog cambio de estado
│   └── StaffDocumentList.tsx     ['use client'] lista documentos adjuntos
├── _actions/
│   ├── create-staff.ts           [Server Action] POST /api/v1/staff
│   ├── update-staff.ts           [Server Action] PATCH /api/v1/staff/:id
│   ├── update-staff-status.ts    [Server Action] PATCH /api/v1/staff/:id/status
│   └── delete-staff.ts           [Server Action] DELETE /api/v1/staff/:id
├── _hooks/
│   ├── use-staff.ts              [React Query] listado paginado
│   └── use-staff-member.ts       [React Query] detalle de un miembro
└── _types/
    └── index.ts                  [Zod schemas + TS types]
```

### Tipos compartidos en `@core`

```
src/@core/types/
└── staff.types.ts    [Interfaces espejo de los DTOs del backend]
```

---

## 4. Diseño UI/UX — Art Direction

### 4.1. Sistema de Diseño

El módulo hereda los tokens de `globals.css` de Vyma (Vyma Cyan `#21DEBE` / HSL 170 74%) con estética **Enterprise Dark Dashboard** de alta densidad:

| Token semántico         | Uso en el módulo                                           |
| :---------------------- | :--------------------------------------------------------- |
| `bg-background`         | Fondo general de la página                                 |
| `bg-card`               | Fondo de tarjetas de legajo y secciones                    |
| `text-primary`          | Acciones primarias, badges activos, highlights (Vyma Cyan) |
| `text-muted-foreground` | Labels secundarios, metadatos                              |
| `border-border`         | Separadores, bordes de inputs y tarjetas                   |
| `bg-destructive`        | Badge TERMINATED, botón Eliminar                           |

### 4.2. Pantalla 1 — Listado `/personal`

```
┌──────────────────────────────────────────────────────────────────────┐
│  Personal de Limpieza                      [+ Nuevo Colaborador]     │
├──────────────────────────────────────────────────────────────────────┤
│  [Buscar nombre o CI...]    [Estado ▼]    [Sucursal ▼]              │
├──────────────────────────────────────────────────────────────────────┤
│  Colaborador         CI           Estado      Sucursal    Acciones  │
├──────────────────────────────────────────────────────────────────────┤
│  [MA] M. González    4.123.456    ● Activo    Cliente A   [···]     │
│  [JP] J. Pérez       3.987.654    ○ Inactivo  Cliente B   [···]     │
├──────────────────────────────────────────────────────────────────────┤
│  34 colaboradores                              [< 1  2  3  4 >]     │
└──────────────────────────────────────────────────────────────────────┘
```

**Menú de acciones `[···]`:** Ver detalle, Editar, Cambiar estado, Eliminar

**Badges de estado:**

- ACTIVE → `bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400`
- INACTIVE → `bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400`
- ON_LEAVE → `bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400`
- TERMINATED → `bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400`

### 4.3. Pantalla 2 — Formulario `/personal/nuevo` y `/personal/[id]/edit`

```
┌──────────────────────────────────────────────────────────────────────┐
│  ← Volver a Personal     Nuevo Colaborador     [Cancelar] [Guardar] │
├──────────────────────────────────────────────────────────────────────┤
│  [Datos Personales]  [Datos Laborales]  [Salario & Banco]           │
├──────────────────────────────────────────────────────────────────────┤
│  Nombres *                    Apellidos *                            │
│  [_____________________]      [_____________________]               │
│                                                                      │
│  Cédula de Identidad *        Género                                 │
│  [_____________________]      [Seleccionar ▼]                        │
│                                                                      │
│  Teléfono                     Email                                  │
│  [_____________________]      [_____________________]               │
│                                                                      │
│  Dirección                                                           │
│  [__________________________________________]                        │
│                                                                      │
│  Fecha de Nacimiento                                                 │
│  [  DD / MM / AAAA  ]                                               │
└──────────────────────────────────────────────────────────────────────┘
```

**Tab: Datos Laborales** — Cargo, Tipo Contrato, Fecha Ingreso*, Sucursal, Fecha Baja (condicional)

**Tab: Salario & Banco** — Salario Base*, Tipo Pago, Tarifa/Hora (condicional), IPS toggle, Banco, Nro. Cuenta

### 4.4. Pantalla 3 — Detalle `/personal/[id]`

Layout 1/3 + 2/3:

- **Panel izquierdo:** Avatar con iniciales (Shadcn `Avatar`), nombre completo, badge de estado, sucursal, acciones rápidas: [Editar] [Cambiar estado] [Eliminar]
- **Panel derecho:** Tabs con Datos Personales | Datos Laborales | Parámetros Salariales | Documentos

### 4.5. Micro-interacciones (ui-craft-engineer)

| Elemento           | Clase aplicada                                                             |
| :----------------- | :------------------------------------------------------------------------- |
| Filas de tabla     | `hover:bg-muted/50 transition-colors duration-200`                         |
| Botones            | `transition-all duration-200 ease-in-out`                                  |
| Badges             | `transition-colors duration-200`                                           |
| Dropdown menú      | `animate-in fade-in-0 zoom-in-95` (Radix automático)                       |
| Dialog/AlertDialog | Overlay + entrada suave (Radix automático)                                 |
| Focus              | `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2` |

### 4.6. Instalación de Componentes Shadcn/UI

```bash
npx shadcn@latest add table badge dialog alert-dialog form input select \
  tabs dropdown-menu avatar skeleton tooltip switch
```

---

## 5. Contratos de API y Tipos

### 5.1. Tipos globales — `src/@core/types/staff.types.ts`

```typescript
// src/@core/types/staff.types.ts

export enum StaffStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  ON_LEAVE = "ON_LEAVE",
  TERMINATED = "TERMINATED",
}

export enum ContractType {
  FULL_TIME = "FULL_TIME",
  PART_TIME = "PART_TIME",
  CASUAL = "CASUAL",
  CONTRACTOR = "CONTRACTOR",
}

export enum PaymentType {
  MONTHLY = "MONTHLY",
  HOURLY = "HOURLY",
  BIWEEKLY = "BIWEEKLY",
}

export enum StaffGender {
  MALE = "MALE",
  FEMALE = "FEMALE",
  OTHER = "OTHER",
}

export interface StaffDocument {
  title: string;
  url: string;
  category: string;
}

export interface StaffMember {
  id: number;
  uuid: string;
  companyId: number;
  userId: number | null;
  // Datos personales
  firstName: string;
  lastName: string;
  nationalId: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  gender: StaffGender;
  birthDate: string | null; // ISO date string YYYY-MM-DD
  // Datos laborales
  position: string;
  contractType: ContractType;
  status: StaffStatus;
  hireDate: string;
  terminationDate: string | null;
  assignedLocation: string | null;
  // Parámetros salariales
  baseSalary: number;
  paymentType: PaymentType;
  hourlyRate: number | null;
  hasIpsCoverage: boolean;
  bankName: string | null;
  bankAccountNumber: string | null;
  // Documentos
  documentUrls: StaffDocument[] | null;
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedStaffResponse {
  data: StaffMember[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface StaffQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: StaffStatus;
  assignedLocation?: string;
}
```

### 5.2. Zod Schemas — `src/app/(admin)/personal/_types/index.ts`

```typescript
// src/app/(admin)/personal/_types/index.ts
import { z } from "zod";
import { StaffStatus, ContractType, PaymentType, StaffGender } from "@/@core";

export const StaffMemberSchema = z.object({
  // Datos personales
  firstName: z.string().min(2, "Nombre requerido").max(100),
  lastName: z.string().min(2, "Apellido requerido").max(100),
  nationalId: z
    .string()
    .min(5, "CI debe tener al menos 5 caracteres")
    .max(20, "CI no puede exceder 20 caracteres")
    .regex(/^[\d.]+$/, "La CI solo debe contener números y puntos"),
  phone: z.string().max(30).nullable().optional(),
  email: z.string().email("Email inválido").max(150).nullable().optional(),
  address: z.string().max(255).nullable().optional(),
  gender: z.nativeEnum(StaffGender).default(StaffGender.OTHER),
  birthDate: z.string().nullable().optional(),
  // Datos laborales
  position: z.string().min(1).max(100).default("Personal de Limpieza"),
  contractType: z.nativeEnum(ContractType).default(ContractType.FULL_TIME),
  hireDate: z.string().min(1, "La fecha de ingreso es obligatoria"),
  terminationDate: z.string().nullable().optional(),
  assignedLocation: z.string().max(255).nullable().optional(),
  // Parámetros salariales
  baseSalary: z.coerce
    .number({ invalid_type_error: "Debe ser un número" })
    .min(0, "El salario debe ser mayor o igual a 0"),
  paymentType: z.nativeEnum(PaymentType).default(PaymentType.MONTHLY),
  hourlyRate: z.coerce.number().nullable().optional(),
  hasIpsCoverage: z.boolean().default(true),
  bankName: z.string().max(100).nullable().optional(),
  bankAccountNumber: z.string().max(50).nullable().optional(),
});

export const UpdateStaffStatusSchema = z.object({
  status: z.nativeEnum(StaffStatus, { required_error: "El estado es obligatorio" }),
});

export type StaffMemberFormData = z.infer<typeof StaffMemberSchema>;
export type UpdateStaffStatusFormData = z.infer<typeof UpdateStaffStatusSchema>;
```

### 5.3. Endpoints Consumidos

| Método   | Endpoint                   | Estrategia              | Componente                        |
| :------- | :------------------------- | :---------------------- | :-------------------------------- |
| `GET`    | `/api/v1/staff`            | RSC fetch + React Query | `page.tsx` + `use-staff.ts`       |
| `GET`    | `/api/v1/staff/:id`        | RSC fetch               | `[id]/page.tsx`                   |
| `POST`   | `/api/v1/staff`            | Server Action           | `_actions/create-staff.ts`        |
| `PATCH`  | `/api/v1/staff/:id`        | Server Action           | `_actions/update-staff.ts`        |
| `PATCH`  | `/api/v1/staff/:id/status` | Server Action           | `_actions/update-staff-status.ts` |
| `DELETE` | `/api/v1/staff/:id`        | Server Action           | `_actions/delete-staff.ts`        |

---

## 6. Server Actions

### `_actions/create-staff.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { api } from "@/lib";
import { StaffMemberSchema } from "../_types";
import type { StaffMemberFormData } from "../_types";

export async function createStaff(data: StaffMemberFormData) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) throw new Error("No autorizado");

  const validated = StaffMemberSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.post("/staff", validated.data, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    revalidatePath("/personal");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al crear el colaborador" };
  }
}
```

### `_actions/update-staff.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { api } from "@/lib";
import { StaffMemberSchema } from "../_types";
import type { StaffMemberFormData } from "../_types";

export async function updateStaff(id: number, data: StaffMemberFormData) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) throw new Error("No autorizado");

  const validated = StaffMemberSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.patch(`/staff/${id}`, validated.data, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    revalidatePath(`/personal/${id}`);
    revalidatePath("/personal");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al actualizar el colaborador" };
  }
}
```

### `_actions/update-staff-status.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { api } from "@/lib";
import { UpdateStaffStatusSchema } from "../_types";
import type { UpdateStaffStatusFormData } from "../_types";

export async function updateStaffStatus(id: number, data: UpdateStaffStatusFormData) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) throw new Error("No autorizado");

  const validated = UpdateStaffStatusSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.patch(`/staff/${id}/status`, validated.data, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    revalidatePath(`/personal/${id}`);
    revalidatePath("/personal");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al actualizar el estado" };
  }
}
```

### `_actions/delete-staff.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { api } from "@/lib";

export async function deleteStaff(id: number) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) throw new Error("No autorizado");

  try {
    await api.delete(`/staff/${id}`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });
    revalidatePath("/personal");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al eliminar el colaborador" };
  }
}
```

---

## 7. React Query Hooks

### `_hooks/use-staff.ts`

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { PaginatedStaffResponse, StaffQueryParams } from "@/@core";

export function useStaff(params: StaffQueryParams = {}) {
  return useQuery<PaginatedStaffResponse>({
    queryKey: ["staff", params],
    queryFn: async () => {
      const { data } = await api.get("/staff", { params });
      return data;
    },
    staleTime: 30_000, // 30 segundos
    placeholderData: (prev) => prev, // sin parpadeo al cambiar filtros
  });
}
```

### `_hooks/use-staff-member.ts`

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { StaffMember } from "@/@core";

export function useStaffMember(id: number) {
  return useQuery<StaffMember>({
    queryKey: ["staff", id],
    queryFn: async () => {
      const { data } = await api.get(`/staff/${id}`);
      return data;
    },
    staleTime: 60_000, // 1 minuto
    enabled: !!id,
  });
}
```

---

## 8. Páginas RSC (Next.js 15 — Async Params)

### `page.tsx` — Listado

```typescript
// src/app/(admin)/personal/page.tsx
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { api } from '@/lib';
import { StaffTable, TableSkeleton } from './_components/StaffTable';

export const metadata: Metadata = {
  title: 'Personal | Vyma Admin',
  description: 'Gestión del legajo digital de personal de limpieza',
};

interface PageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    status?: string;
    assignedLocation?: string;
  }>;
}

export default async function PersonalPage({ searchParams }: PageProps) {
  const { page, search, status, assignedLocation } = await searchParams;
  const session = await getServerSession(authOptions);

  const { data } = await api.get('/staff', {
    params: { page: page ?? 1, limit: 10, search, status, assignedLocation },
    headers: { Authorization: `Bearer ${session?.accessToken}` },
  });

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Personal de Limpieza
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestión del legajo digital de colaboradores
          </p>
        </div>
      </div>
      <Suspense fallback={<TableSkeleton />}>
        <StaffTable initialData={data} />
      </Suspense>
    </div>
  );
}
```

### `[id]/page.tsx` — Detalle con `generateMetadata`

```typescript
// src/app/(admin)/personal/[id]/page.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { api } from '@/lib';
import { StaffDetailCard } from '../_components/StaffDetailCard';
import type { StaffMember } from '@/@core';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions);
    const { data } = await api.get<StaffMember>(`/staff/${id}`, {
      headers: { Authorization: `Bearer ${session?.accessToken}` },
    });
    return {
      title: `${data.firstName} ${data.lastName} | Personal | Vyma Admin`,
    };
  } catch {
    return { title: 'Colaborador | Personal | Vyma Admin' };
  }
}

export default async function StaffMemberPage({ params }: PageProps) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  let staffMember: StaffMember;
  try {
    const { data } = await api.get<StaffMember>(`/staff/${id}`, {
      headers: { Authorization: `Bearer ${session?.accessToken}` },
    });
    staffMember = data;
  } catch {
    notFound();
  }

  return <StaffDetailCard staffMember={staffMember} />;
}
```

---

## 9. Fragmentos de Componentes Clave

### `StaffStatusBadge.tsx`

```tsx
// src/app/(admin)/personal/_components/StaffStatusBadge.tsx
import { cn } from "@/lib/utils";
import { StaffStatus } from "@/@core";

const statusConfig: Record<StaffStatus, { label: string; className: string }> = {
  [StaffStatus.ACTIVE]: {
    label: "Activo",
    className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  },
  [StaffStatus.INACTIVE]: {
    label: "Inactivo",
    className: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  },
  [StaffStatus.ON_LEAVE]: {
    label: "De Licencia",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
  [StaffStatus.TERMINATED]: {
    label: "Desvinculado",
    className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  },
};

export function StaffStatusBadge({ status }: { status: StaffStatus }) {
  const { label, className } = statusConfig[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        "transition-colors duration-200",
        className,
      )}
    >
      {label}
    </span>
  );
}
```

### `DeleteStaffDialog.tsx`

```tsx
// src/app/(admin)/personal/_components/DeleteStaffDialog.tsx
"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteStaff } from "../_actions/delete-staff";

interface Props {
  staffId: number;
  staffName: string;
}

export function DeleteStaffDialog({ staffId, staffName }: Props) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteStaff(staffId);
      if (result.success) {
        toast.success(`${staffName} fue eliminado correctamente`);
        router.push("/personal");
      } else {
        toast.error(result.error ?? "Error al eliminar el colaborador");
      }
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm" className="transition-all duration-200 ease-in-out">
          <Trash2 className="mr-2 h-4 w-4" />
          Eliminar
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar a {staffName}</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción realiza una eliminación lógica del legajo. El registro quedará desactivado
            pero no será borrado permanentemente de la base de datos.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} disabled={isPending}>
            {isPending ? "Eliminando..." : "Confirmar eliminación"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
```

---

## 10. Seguridad y Control de Acceso (RBAC)

| Aspecto                | Implementación                                                                              |
| :--------------------- | :------------------------------------------------------------------------------------------ |
| **Roles permitidos**   | `ADMIN`, `MANAGER` — verificado en cada Server Action via `getServerSession`                |
| **Salario base**       | Visible en UI solo para rol `ADMIN` (condicional en `StaffDetailCard`)                      |
| **Middleware**         | Rutas `(admin)` protegidas por `src/middleware.ts` existente                                |
| **CI única (409)**     | Backend retorna `409 Conflict`; frontend muestra toast de error descriptivo                 |
| **Eliminación lógica** | Backend setea `isActive: false` / `status: TERMINATED`; sin borrado físico                  |
| **Auditoría**          | Eventos `staff.created`, `staff.updated`, `staff.status_changed` gestionados por el backend |

---

## 11. Consideraciones de Rendimiento

| Técnica                         | Justificación                                          |
| :------------------------------ | :----------------------------------------------------- |
| RSC fetch inicial               | Elimina loading state visible en primera carga         |
| React Query + `placeholderData` | Evita parpadeo al cambiar filtros/página               |
| Suspense granular               | Header visible inmediatamente; skeleton solo en tabla  |
| `revalidatePath`                | Invalida caché RSC tras cada mutación                  |
| `staleTime` 30s/60s             | Apropiado para datos RRHH de baja frecuencia de cambio |

---

## 12. Plan de Implementación por Capas

### Capa 1 — Contratos y Tipos

- [ ] `src/@core/types/staff.types.ts` — Interfaces, Enums espejo del backend
- [ ] `src/app/(admin)/personal/_types/index.ts` — Zod schemas + tipos inferidos
- [ ] Exportar tipos desde `src/@core/index.ts`

### Capa 2 — Server Actions

- [ ] `_actions/create-staff.ts`
- [ ] `_actions/update-staff.ts`
- [ ] `_actions/update-staff-status.ts`
- [ ] `_actions/delete-staff.ts`
- [ ] `_actions/upload-staff-document.ts` — Carga multipart vía `POST /media/upload` + `PATCH /staff/:id`

### Capa 3 — Componentes Client

- [ ] `_components/StaffStatusBadge.tsx`
- [ ] `_components/StaffTable.tsx` — tabla con filtros, paginación y menú de acciones
- [ ] `_components/StaffForm.tsx` — formulario multi-sección con RHF + Zod
- [ ] `_components/StaffDetailCard.tsx` — vista de perfil del colaborador
- [ ] `_components/DeleteStaffDialog.tsx` — AlertDialog de confirmación
- [ ] `_components/StaffStatusDialog.tsx` — Dialog para cambio de estado
- [ ] `_components/StaffDocumentList.tsx` — lista de documentos adjuntos (CI, Contratos, etc.)
- [ ] `_components/StaffDocumentUploadModal.tsx` — Modal de carga de archivos (PDF/Imágenes) a `/media/upload`

### Capa 4 — React Query Hooks

- [ ] `_hooks/use-staff.ts`
- [ ] `_hooks/use-staff-member.ts`

### Capa 5 — Páginas RSC

- [ ] `page.tsx` — Listado principal
- [ ] `loading.tsx` — Skeleton de tabla
- [ ] `error.tsx` — Pantalla de error con reset button
- [ ] `[id]/page.tsx` — Detalle con `generateMetadata`
- [ ] `[id]/edit/page.tsx` — Formulario de edición
- [ ] `nuevo/page.tsx` — Formulario de creación

### Capa 6 — Layout y Navegación

- [ ] `layout.tsx` — Breadcrumb dinámico del módulo
- [ ] Agregar ítem "Personal" al sidebar de `(admin)/layout.tsx` con ícono `Users` de Lucide

### Capa 7 — Instalación de Componentes Shadcn/UI

```bash
npx shadcn@latest add table badge dialog alert-dialog form input select \
  tabs dropdown-menu avatar skeleton tooltip switch
```

### Capa 8 — Verificación y QA

- [ ] Flujo E2E: Crear → Ver detalle → Editar → Cambiar estado → Eliminar
- [ ] Validaciones Zod: campos requeridos, formato CI, mínimos/máximos
- [ ] Carga de adjuntos: subir Cédula (PDF/Imagen) vía `POST /media/upload` y verificar persistencia en `documentUrls`
- [ ] Error 409 (CI duplicada): toast de error descriptivo al usuario
- [ ] Dark mode: contraste WCAG mínimo 4.5:1 en badges y formularios
- [ ] Responsive: tabla con scroll horizontal en viewport < 768px
- [ ] Acceso: confirmar que `/personal/*` está bloqueado para roles no autorizados

---

## 13. Extensiones Futuras (Roadmap)

| Fase   | Feature Frontend                                                     |
| :----- | :------------------------------------------------------------------- |
| Fase 2 | Vista de Asistencia y calendario de horarios                         |
| Fase 2 | Dashboard de horas trabajadas y cómputo de extras                    |
| Fase 2 | Panel de Pre-liquidación (IPS 9% / Patronal 16.5% / Aguinaldo 8.33%) |
| Fase 2 | Alertas de vencimiento 48hs para altas/bajas                         |
| Fase 3 | Botón "Exportar REI IPS (.txt)"                                      |
| Fase 3 | Generador de Planillas REGOBPAT (MTESS)                              |
| Fase 3 | Dispersión bancaria — exportar CSV por banco                         |
