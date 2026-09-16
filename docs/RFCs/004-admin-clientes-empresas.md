# RFC-004: Módulo de Clientes / Empresas — Admin Next.js 15

- **Estado:** Propuesto (Draft)
- **Fecha:** 2026-08-13
- **Autor:** Frontend Tech Lead (Agente AI)
- **PRD de Referencia:** [`docs/PRDs/PRD-clientes-empresas.md`](../PRDs/PRD-clientes-empresas.md)
- **Backend RFC:** [`docs/Backend/RFC-013-clientes-empresas.md`](../Backend/RFC-013-clientes-empresas.md)
- **Módulo Backend:** `ClientsModule` — `src/clients/` (NestJS)
- **Ruta del Módulo:** `src/app/(admin)/clientes/`
- **Próximo paso:** `/develop-module`

---

## 1. Resumen Ejecutivo

Este RFC define la arquitectura técnica del frontend para el **Módulo de Clientes y Empresas (MVP — Fase 1)**. Permite a usuarios con rol `ADMIN` o `MANAGER` crear, visualizar, editar y gestionar la ficha completa de cuentas corporativas (Persona Física o Jurídica), incluyendo sus representantes legales, sedes operativas (con geocerca) y contratos B2B.

El alcance del **MVP** es el CRUD completo de `Client` + `ClientRepresentative` + `Establishment` + `Contract`, alineado con el backend RFC-013 Fase 1. Fases de dashboard de cobertura real-time, alertas de vencimiento y facturación electrónica SIFEN se documentan como roadmap.

El módulo sigue el mismo patrón arquitectónico del módulo **Personal** (`app/(admin)/personal`): RSC pages, Client components con React Query, Server Actions y Zod schemas.

---

## 2. Hoja de Ruta (Alineada con Backend RFC-013)

```mermaid
graph TD
    subgraph Fase1["Fase 1 — MVP (Este RFC)"]
        F1A["CRUD Client (Ficha Fiscal PF/PJ)"]
        F1B["CRUD ClientRepresentative"]
        F1C["CRUD Establishment + Geocerca (opcional)"]
        F1D["CRUD Contract (Abono Fijo requerido)"]
        F1E["Asignación N:M Staff ↔ Establishment"]
    end
    subgraph Fase2["Fase 2 — Operativa"]
        F2A["Dashboard de Cobertura Real-Time"]
        F2B["Alertas de Vencimiento (60-90 días)"]
        F2C["Centros de Costo por Establecimiento"]
        F2D["Lógica de Bolsa de Horas"]
    end
    subgraph Fase3["Fase 3 — SIFEN"]
        F3A["Pre-liquidación y Factura Electrónica"]
        F3B["SDR — Service Delivery Report mensual"]
        F3C["Auditoría SUACE/VUE"]
    end
    Fase1 --> Fase2 --> Fase3
```

---

## 3. Estructura de Archivos del Módulo

```
src/app/(admin)/clientes/
├── layout.tsx                          [RSC] breadcrumb + nav del módulo
├── page.tsx                            [RSC] listado paginado de clientes
├── loading.tsx                         [Skeleton] tabla en carga
├── error.tsx                           ['use client'] botón de reset
├── nuevo/
│   └── page.tsx                        [RSC] wrapper formulario de creación
├── [id]/
│   ├── page.tsx                        [RSC] detalle del cliente con tabs
│   ├── edit/
│   │   └── page.tsx                    [RSC] wrapper formulario de edición
│   ├── representantes/
│   │   ├── nuevo/
│   │   │   └── page.tsx               [RSC] crear representante
│   │   └── [repId]/
│   │       └── edit/
│   │           └── page.tsx           [RSC] editar representante
│   └── establecimientos/
│       ├── nuevo/
│       │   └── page.tsx               [RSC] crear establecimiento
│       └── [estId]/
│           ├── page.tsx               [RSC] detalle del establecimiento
│           ├── edit/
│           │   └── page.tsx           [RSC] editar establecimiento
│           └── contratos/
│               ├── nuevo/
│               │   └── page.tsx       [RSC] crear contrato
│               └── [conId]/
│                   └── edit/
│                       └── page.tsx   [RSC] editar contrato
├── _components/
│   ├── ClientTable.tsx                 ['use client'] tabla sortable con filtros
│   ├── ClientForm.tsx                  ['use client'] RHF + Zod multi-sección PF/PJ
│   ├── ClientTypeBadge.tsx             [RSC] badge PF/PJ
│   ├── ClientDetailCard.tsx            ['use client'] vista detalle del cliente (tabs)
│   ├── DeleteClientDialog.tsx          ['use client'] AlertDialog confirm eliminación
│   ├── RepresentativeList.tsx          ['use client'] lista de representantes (inline)
│   ├── RepresentativeForm.tsx          ['use client'] RHF + Zod formulario representante
│   ├── DeleteRepresentativeDialog.tsx  ['use client'] AlertDialog confirm
│   ├── EstablishmentList.tsx           ['use client'] lista de sedes del cliente
│   ├── EstablishmentForm.tsx           ['use client'] RHF + Zod + geocerca opcional
│   ├── DeleteEstablishmentDialog.tsx   ['use client'] AlertDialog confirm
│   ├── ContractList.tsx                ['use client'] lista de contratos por sede
│   ├── ContractForm.tsx                ['use client'] RHF + Zod formulario contrato
│   ├── ContractStatusBadge.tsx         [RSC] badge de estado del contrato
│   ├── DeleteContractDialog.tsx        ['use client'] AlertDialog confirm
│   └── StaffAssignmentList.tsx         ['use client'] personal asignado a la sede
├── _actions/
│   ├── create-client.ts               [Server Action] POST /api/v1/clients
│   ├── update-client.ts               [Server Action] PATCH /api/v1/clients/:id
│   ├── delete-client.ts               [Server Action] DELETE /api/v1/clients/:id
│   ├── create-representative.ts       [Server Action] POST .../representatives
│   ├── update-representative.ts       [Server Action] PATCH .../representatives/:id
│   ├── delete-representative.ts       [Server Action] DELETE .../representatives/:id
│   ├── create-establishment.ts        [Server Action] POST .../establishments
│   ├── update-establishment.ts        [Server Action] PATCH .../establishments/:id
│   ├── delete-establishment.ts        [Server Action] DELETE .../establishments/:id
│   ├── create-contract.ts             [Server Action] POST .../contracts
│   ├── update-contract.ts             [Server Action] PATCH .../contracts/:id
│   ├── delete-contract.ts             [Server Action] DELETE .../contracts/:id
│   ├── assign-staff.ts                [Server Action] POST .../establishments/:id/staff
│   └── unassign-staff.ts              [Server Action] DELETE .../establishments/:id/staff/:staffId
├── _hooks/
│   ├── use-clients.ts                 [React Query] listado paginado de clientes
│   ├── use-client.ts                  [React Query] detalle de un cliente
│   ├── use-representatives.ts         [React Query] representantes del cliente
│   ├── use-establishments.ts          [React Query] sedes del cliente
│   ├── use-establishment.ts           [React Query] detalle de una sede
│   ├── use-contracts.ts               [React Query] contratos de un establecimiento
│   └── use-establishment-staff.ts     [React Query] personal asignado a la sede
└── _types/
    └── index.ts                       [Zod schemas + TS types]
```

### Tipos compartidos en `@core`

```
src/@core/types/
└── clients.types.ts    [Interfaces espejo de los DTOs del backend]
```

---

## 4. Diseño UI/UX — Art Direction (ui-craft-engineer)

### 4.1. Sistema de Diseño

El módulo hereda los tokens de `globals.css` de Vyma (Cyan `#21DEBE` / HSL 170 74%) con la misma estética **Enterprise Dark Dashboard** del módulo Personal:

| Token semántico         | Uso en el módulo                           |
| :---------------------- | :----------------------------------------- |
| `bg-background`         | Fondo general de la página                 |
| `bg-card`               | Fondo de tarjetas de ficha y secciones     |
| `text-primary`          | Acciones primarias, highlights (Vyma Cyan) |
| `text-muted-foreground` | Labels secundarios, metadatos              |
| `border-border`         | Separadores, bordes de inputs y tarjetas   |
| `bg-destructive`        | Badge CANCELADO, botón Eliminar            |

### 4.2. Pantalla 1 — Listado `/clientes`

```
┌──────────────────────────────────────────────────────────────────────┐
│  Clientes / Empresas                         [+ Nuevo Cliente]       │
├──────────────────────────────────────────────────────────────────────┤
│  [Buscar por RUC, razón social...]  [Tipo ▼]  [Estado ▼]           │
├──────────────────────────────────────────────────────────────────────┤
│  Cliente              RUC           Tipo        Contacto   Acciones  │
├──────────────────────────────────────────────────────────────────────┤
│  [AC] ACME S.A.       80012345-6   PJ          acme@...   [···]     │
│  [JP] Juan Pérez      4123456-7    PF          juan@...   [···]     │
├──────────────────────────────────────────────────────────────────────┤
│  28 clientes                                   [< 1  2  3  4 >]     │
└──────────────────────────────────────────────────────────────────────┘
```

**Badges de tipo:**

- `PERSONA_JURIDICA` → `bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400`
- `PERSONA_FISICA` → `bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400`

### 4.3. Pantalla 2 — Formulario `/clientes/nuevo` y `/clientes/[id]/edit`

Formulario multi-sección con **tabs** condicionales según `clientType`:

```
┌──────────────────────────────────────────────────────────────────────┐
│  ← Volver    Nuevo Cliente              [Cancelar] [Guardar]         │
├──────────────────────────────────────────────────────────────────────┤
│  [Datos Fiscales]  [Contacto]  [Domicilio Fiscal]                   │
├──────────────────────────────────────────────────────────────────────┤
│  Tipo de Cliente *                                                    │
│  ◉ Persona Jurídica   ○ Persona Física                              │
│                                                                      │
│  (PJ) Razón Social *          (PF) Nombres *    (PF) Apellidos *    │
│  [___________________]        [__________]       [__________]        │
│                                                                      │
│  RUC *              Nombre de Fantasía      Condición IVA *          │
│  [____________]     [______________]        [Seleccionar ▼]          │
│                                                                      │
│  Forma Societaria                                                    │
│  [Seleccionar ▼]                                                     │
└──────────────────────────────────────────────────────────────────────┘
```

**Condicionales:**

- `PERSONA_JURIDICA`: Razón Social obligatoria, Forma Societaria (SA, SRL, etc.)
- `PERSONA_FISICA`: Nombres + Apellidos + Fecha Nac. obligatorios

### 4.4. Pantalla 3 — Detalle `/clientes/[id]`

Layout 1/3 + 2/3 (igual que módulo Personal):

- **Panel izquierdo:** Avatar con iniciales de razón social, RUC formateado, badge de tipo PF/PJ, condición IVA, contacto principal, acciones rápidas: [Editar] [Eliminar]
- **Panel derecho:** Tabs: **Datos Fiscales** | **Representantes** | **Establecimientos** | **Contratos**

### 4.5. Pantalla 4 — Detalle Establecimiento `/clientes/[id]/establecimientos/[estId]`

```
┌──────────────────────────────────────────────────────────────────────┐
│  ← Volver al Cliente     Sede: Planta Central    [Editar] [Eliminar]│
├──────────────────────────────────────────────────────────────────────┤
│  📍 Geocerca activa: -25.2867, -57.6470 (Radio: 200m)               │
│                                                                      │
│  [Contratos]  [Personal Asignado]                                   │
├──────────────────────────────────────────────────────────────────────┤
│  Tipo            Monto Mensual     Vigencia          Estado           │
│  Abono Fijo      PYG 5.500.000     2026-01 → 2026-12  ● Activo       │
└──────────────────────────────────────────────────────────────────────┘
```

### 4.6. Badges de Estado de Contrato

| ContractStatus | Clases                                                                     |
| :------------- | :------------------------------------------------------------------------- |
| `ACTIVO`       | `bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400`     |
| `VENCIDO`      | `bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400`             |
| `RENOVANDO`    | `bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400` |
| `CANCELADO`    | `bg-slate-100 text-slate-500 dark:bg-slate-800/40 dark:text-slate-400`     |

### 4.7. Micro-interacciones (ui-craft-engineer)

| Elemento           | Clase aplicada                                                             |
| :----------------- | :------------------------------------------------------------------------- |
| Filas de tabla     | `hover:bg-muted/40 transition-colors duration-200 border-border/40`        |
| Botones            | `transition-all duration-200 ease-in-out`                                  |
| Badges             | `transition-colors duration-200`                                           |
| Dropdown menú      | `animate-in fade-in-0 zoom-in-95` (Radix automático)                       |
| Dialog/AlertDialog | Overlay + entrada suave (Radix automático)                                 |
| Focus              | `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2` |
| Cards de detalle   | `shadow-2xs hover:shadow-sm transition-shadow duration-200`                |

### 4.8. Instalación de Componentes Shadcn/UI

```bash
npx shadcn@latest add table badge dialog alert-dialog form input select \
  tabs dropdown-menu avatar skeleton tooltip switch separator card radio-group
```

---

## 5. Contratos de API y Tipos

### 5.1. Tipos globales — `src/@core/types/clients.types.ts`

```typescript
// src/@core/types/clients.types.ts

// ─── Enums ───────────────────────────────────────────────────────────────────

export enum ClientType {
  PERSONA_FISICA = "PERSONA_FISICA",
  PERSONA_JURIDICA = "PERSONA_JURIDICA",
}

export enum TaxCondition {
  IVA_10 = "IVA_10",
  IVA_5 = "IVA_5",
  EXENTO = "EXENTO",
}

export enum BusinessForm {
  // Persona Física
  EIRL = "EIRL",
  CONDOMINIO = "CONDOMINIO",
  SUCESION = "SUCESION",
  // Persona Jurídica
  SA = "SA",
  SRL = "SRL",
  SUCURSAL_EXT = "SUCURSAL_EXT",
  SIMPLE = "SIMPLE",
}

export enum RepresentativeRole {
  PROPIETARIO = "PROPIETARIO",
  GERENTE = "GERENTE",
  SOCIO = "SOCIO",
  APODERADO = "APODERADO",
}

export enum DocumentType {
  CEDULA_PY = "CEDULA_PY",
  PASAPORTE = "PASAPORTE",
  RUC = "RUC",
}

export enum ClientContractType {
  ABONO_FIJO = "ABONO_FIJO",
  BOLSA_HORAS = "BOLSA_HORAS",
  EVENTO_ADICIONAL = "EVENTO_ADICIONAL",
}

export enum ContractStatus {
  ACTIVO = "ACTIVO",
  VENCIDO = "VENCIDO",
  RENOVANDO = "RENOVANDO",
  CANCELADO = "CANCELADO",
}

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface ClientRepresentative {
  id: string;
  clientId: string;
  firstName: string;
  lastName: string;
  documentType: DocumentType;
  documentNumber: string;
  nationality: string | null;
  gender: string | null;
  maritalStatus: string | null;
  role: RepresentativeRole;
  profession: string | null;
  professionalRegistrationNumber: string | null;
  roleStartDate: string | null;
  roleEndDate: string | null;
  sharesCount: number | null;
  shareValue: number | null;
  totalSharesValue: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface AccessSchedule {
  day: string;
  from: string;
  to: string;
}

export interface Establishment {
  id: string;
  clientId: string;
  name: string;
  isHeadquarters: boolean;
  cadastralAccount: string | null;
  padronNumber: string | null;
  estateFincaNumber: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  locationReference: string | null;
  // Geocerca (opcional Fase 1)
  latitude: number | null;
  longitude: number | null;
  geofenceRadiusMeters: number | null;
  // Metadatos operativos (Fase 2)
  accessSchedules: AccessSchedule[] | null;
  requiredPpe: string[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface ClientContract {
  id: string;
  establishmentId: string;
  contractType: ClientContractType;
  status: ContractStatus;
  monthlyAmount: number;
  currency: string;
  hoursBundleTotal: number | null;
  hourlyRate: number | null;
  startDate: string;
  endDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StaffAssignment {
  id: string;
  staffMemberId: number;
  establishmentId: string;
  startDate: string;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
  staffMember?: {
    id: number;
    firstName: string;
    lastName: string;
    position: string;
    nationalId: string;
  };
}

export interface Client {
  id: string;
  companyId: number;
  clientType: ClientType;
  ruc: string;
  businessName: string;
  fantasyName: string | null;
  taxCondition: TaxCondition;
  businessForm: BusinessForm | null;
  // Solo Persona Física
  firstName: string | null;
  lastName: string | null;
  birthDate: string | null;
  // Contacto
  emailPrimary: string | null;
  emailSecondary: string | null;
  phone: string | null;
  // Domicilio Fiscal
  fiscalDepartment: string | null;
  fiscalDistrict: string | null;
  fiscalLocality: string | null;
  fiscalNeighborhood: string | null;
  fiscalAddress: string | null;
  // Relaciones (opcionales, dependen del endpoint)
  representatives?: ClientRepresentative[];
  establishments?: Establishment[];
  // Timestamps
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedClientsResponse {
  data: Client[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ClientQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: ClientType;
  ruc?: string;
  fantasyName?: string;
  isActive?: boolean;
}
```

### 5.2. Zod Schemas — `src/app/(admin)/clientes/_types/index.ts`

```typescript
// src/app/(admin)/clientes/_types/index.ts
import { z } from "zod";
import {
  ClientType,
  TaxCondition,
  BusinessForm,
  RepresentativeRole,
  DocumentType,
  ClientContractType,
  ContractStatus,
} from "@/@core";

// ─── Client Schema ────────────────────────────────────────────────────────────

export const ClientSchema = z
  .object({
    clientType: z.nativeEnum(ClientType),
    ruc: z
      .string()
      .min(5, "RUC inválido")
      .max(20, "RUC no puede exceder 20 caracteres")
      .regex(/^[\d-]+$/, "El RUC solo debe contener números y guiones"),
    businessName: z.string().min(2, "Razón social requerida").max(200),
    fantasyName: z.string().max(200).nullable().optional(),
    taxCondition: z.nativeEnum(TaxCondition).default(TaxCondition.IVA_10),
    businessForm: z.nativeEnum(BusinessForm).nullable().optional(),
    // Solo Persona Física (condicionales)
    firstName: z.string().max(100).nullable().optional(),
    lastName: z.string().max(100).nullable().optional(),
    birthDate: z.string().nullable().optional(),
    // Contacto
    emailPrimary: z.string().email("Email inválido").max(150).nullable().optional(),
    emailSecondary: z.string().email("Email inválido").max(150).nullable().optional(),
    phone: z.string().max(30).nullable().optional(),
    // Domicilio Fiscal
    fiscalDepartment: z.string().max(100).nullable().optional(),
    fiscalDistrict: z.string().max(100).nullable().optional(),
    fiscalLocality: z.string().max(100).nullable().optional(),
    fiscalNeighborhood: z.string().max(100).nullable().optional(),
    fiscalAddress: z.string().max(255).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.clientType === ClientType.PERSONA_FISICA) {
      if (!data.firstName || data.firstName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["firstName"],
          message: "Nombre requerido para Persona Física",
        });
      }
      if (!data.lastName || data.lastName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["lastName"],
          message: "Apellido requerido para Persona Física",
        });
      }
    }
  });

// ─── Representative Schema ────────────────────────────────────────────────────

export const RepresentativeSchema = z.object({
  firstName: z.string().min(2, "Nombre requerido").max(100),
  lastName: z.string().min(2, "Apellido requerido").max(100),
  documentType: z.nativeEnum(DocumentType).default(DocumentType.CEDULA_PY),
  documentNumber: z.string().min(4, "Número de documento requerido").max(30),
  nationality: z.string().max(60).nullable().optional(),
  gender: z.string().max(20).nullable().optional(),
  maritalStatus: z.string().max(30).nullable().optional(),
  role: z.nativeEnum(RepresentativeRole),
  profession: z.string().max(100).nullable().optional(),
  professionalRegistrationNumber: z.string().max(50).nullable().optional(),
  roleStartDate: z.string().nullable().optional(),
  roleEndDate: z.string().nullable().optional(),
  // Solo si role = SOCIO
  sharesCount: z.coerce.number().int().nullable().optional(),
  shareValue: z.coerce.number().nullable().optional(),
  totalSharesValue: z.coerce.number().nullable().optional(),
});

// ─── Establishment Schema ─────────────────────────────────────────────────────

export const EstablishmentSchema = z.object({
  name: z.string().min(2, "Nombre del establecimiento requerido").max(200),
  isHeadquarters: z.boolean().default(false),
  // Datos VUE/RIEL (opcionales Fase 1)
  cadastralAccount: z.string().max(50).nullable().optional(),
  padronNumber: z.string().max(30).nullable().optional(),
  estateFincaNumber: z.string().max(30).nullable().optional(),
  // Contacto
  phone: z.string().max(30).nullable().optional(),
  email: z.string().email("Email inválido").max(150).nullable().optional(),
  address: z.string().max(255).nullable().optional(),
  locationReference: z.string().max(255).nullable().optional(),
  // Geocerca (opcional Fase 1)
  latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  geofenceRadiusMeters: z.coerce.number().int().min(10).max(5000).nullable().optional(),
});

// ─── Contract Schema ──────────────────────────────────────────────────────────

export const ClientContractSchema = z.object({
  contractType: z.nativeEnum(ClientContractType).default(ClientContractType.ABONO_FIJO),
  status: z.nativeEnum(ContractStatus).default(ContractStatus.ACTIVO),
  monthlyAmount: z.coerce
    .number({ invalid_type_error: "Debe ser un número" })
    .min(0, "El monto debe ser mayor o igual a 0"),
  currency: z.string().max(3).default("PYG"),
  hoursBundleTotal: z.coerce.number().nullable().optional(),
  hourlyRate: z.coerce.number().nullable().optional(),
  startDate: z.string().min(1, "La fecha de inicio es obligatoria"),
  endDate: z.string().nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
});

// ─── Staff Assignment Schema ──────────────────────────────────────────────────

export const StaffAssignmentSchema = z.object({
  staffMemberId: z.coerce.number().int().min(1, "Seleccione un colaborador"),
  startDate: z.string().min(1, "La fecha de inicio es obligatoria"),
});

// ─── Inferred Types ───────────────────────────────────────────────────────────

export type ClientFormData = z.infer<typeof ClientSchema>;
export type RepresentativeFormData = z.infer<typeof RepresentativeSchema>;
export type EstablishmentFormData = z.infer<typeof EstablishmentSchema>;
export type ClientContractFormData = z.infer<typeof ClientContractSchema>;
export type StaffAssignmentFormData = z.infer<typeof StaffAssignmentSchema>;
```

### 5.3. Endpoints Consumidos

> Todos los endpoints requieren `Authorization: Bearer <token>` (inyectado por `getAuthHeaders()`).
> Roles: `ADMIN` y `MANAGER`. Solo `ADMIN` puede eliminar (`DELETE`).

#### Clientes (`/api/v1/clients`)

| Método   | Endpoint              | Estrategia              | Componente                        |
| :------- | :-------------------- | :---------------------- | :-------------------------------- |
| `GET`    | `/api/v1/clients`     | React Query             | `use-clients.ts`                  |
| `GET`    | `/api/v1/clients/:id` | RSC fetch + React Query | `[id]/page.tsx` + `use-client.ts` |
| `POST`   | `/api/v1/clients`     | Server Action           | `_actions/create-client.ts`       |
| `PATCH`  | `/api/v1/clients/:id` | Server Action           | `_actions/update-client.ts`       |
| `DELETE` | `/api/v1/clients/:id` | Server Action           | `_actions/delete-client.ts`       |

#### Representantes (`/api/v1/clients/:clientId/representatives`)

| Método   | Endpoint                  | Estrategia    | Componente                          |
| :------- | :------------------------ | :------------ | :---------------------------------- |
| `GET`    | `.../representatives`     | React Query   | `use-representatives.ts`            |
| `POST`   | `.../representatives`     | Server Action | `_actions/create-representative.ts` |
| `PATCH`  | `.../representatives/:id` | Server Action | `_actions/update-representative.ts` |
| `DELETE` | `.../representatives/:id` | Server Action | `_actions/delete-representative.ts` |

#### Establecimientos (`/api/v1/clients/:clientId/establishments`)

| Método   | Endpoint                 | Estrategia    | Componente                          |
| :------- | :----------------------- | :------------ | :---------------------------------- |
| `GET`    | `.../establishments`     | React Query   | `use-establishments.ts`             |
| `GET`    | `.../establishments/:id` | RSC fetch     | `establecimientos/[estId]/page.tsx` |
| `POST`   | `.../establishments`     | Server Action | `_actions/create-establishment.ts`  |
| `PATCH`  | `.../establishments/:id` | Server Action | `_actions/update-establishment.ts`  |
| `DELETE` | `.../establishments/:id` | Server Action | `_actions/delete-establishment.ts`  |

#### Contratos (`.../establishments/:estId/contracts`)

| Método   | Endpoint            | Estrategia    | Componente                    |
| :------- | :------------------ | :------------ | :---------------------------- |
| `GET`    | `.../contracts`     | React Query   | `use-contracts.ts`            |
| `POST`   | `.../contracts`     | Server Action | `_actions/create-contract.ts` |
| `PATCH`  | `.../contracts/:id` | Server Action | `_actions/update-contract.ts` |
| `DELETE` | `.../contracts/:id` | Server Action | `_actions/delete-contract.ts` |

#### Asignación Staff N:M (`.../establishments/:id/staff`)

| Método   | Endpoint             | Estrategia    | Componente                   |
| :------- | :------------------- | :------------ | :--------------------------- |
| `GET`    | `.../staff`          | React Query   | `use-establishment-staff.ts` |
| `POST`   | `.../staff`          | Server Action | `_actions/assign-staff.ts`   |
| `DELETE` | `.../staff/:staffId` | Server Action | `_actions/unassign-staff.ts` |

---

## 6. Server Actions (Ejemplos Clave)

### `_actions/create-client.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import { ClientSchema } from "../_types";
import type { ClientFormData } from "../_types";

export async function createClient(data: ClientFormData) {
  const headers = await getAuthHeaders();

  const validated = ClientSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.post("/clients", validated.data, { headers });
    revalidatePath("/clientes");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al crear el cliente" };
  }
}
```

### `_actions/update-client.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import { ClientSchema } from "../_types";
import type { ClientFormData } from "../_types";

export async function updateClient(id: string, data: ClientFormData) {
  const headers = await getAuthHeaders();

  const validated = ClientSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.patch(`/clients/${id}`, validated.data, { headers });
    revalidatePath(`/clientes/${id}`);
    revalidatePath("/clientes");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al actualizar el cliente" };
  }
}
```

### `_actions/delete-client.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";

export async function deleteClient(id: string) {
  const headers = await getAuthHeaders();
  try {
    await api.delete(`/clients/${id}`, { headers });
    revalidatePath("/clientes");
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al eliminar el cliente" };
  }
}
```

### `_actions/create-representative.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import { RepresentativeSchema } from "../_types";
import type { RepresentativeFormData } from "../_types";

export async function createRepresentative(clientId: string, data: RepresentativeFormData) {
  const headers = await getAuthHeaders();

  const validated = RepresentativeSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.post(`/clients/${clientId}/representatives`, validated.data, { headers });
    revalidatePath(`/clientes/${clientId}`);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al agregar el representante" };
  }
}
```

### `_actions/create-establishment.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import { EstablishmentSchema } from "../_types";
import type { EstablishmentFormData } from "../_types";

export async function createEstablishment(clientId: string, data: EstablishmentFormData) {
  const headers = await getAuthHeaders();

  const validated = EstablishmentSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.post(`/clients/${clientId}/establishments`, validated.data, { headers });
    revalidatePath(`/clientes/${clientId}`);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al crear el establecimiento" };
  }
}
```

### `_actions/create-contract.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import { ClientContractSchema } from "../_types";
import type { ClientContractFormData } from "../_types";

export async function createContract(
  clientId: string,
  establishmentId: string,
  data: ClientContractFormData,
) {
  const headers = await getAuthHeaders();

  const validated = ClientContractSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.post(
      `/clients/${clientId}/establishments/${establishmentId}/contracts`,
      validated.data,
      { headers },
    );
    revalidatePath(`/clientes/${clientId}/establecimientos/${establishmentId}`);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al crear el contrato" };
  }
}
```

### `_actions/assign-staff.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, getAuthHeaders } from "@/lib";
import { StaffAssignmentSchema } from "../_types";
import type { StaffAssignmentFormData } from "../_types";

export async function assignStaff(
  clientId: string,
  establishmentId: string,
  data: StaffAssignmentFormData,
) {
  const headers = await getAuthHeaders();

  const validated = StaffAssignmentSchema.safeParse(data);
  if (!validated.success) {
    return { success: false, errors: validated.error.flatten().fieldErrors };
  }

  try {
    await api.post(`/clients/${clientId}/establishments/${establishmentId}/staff`, validated.data, {
      headers,
    });
    revalidatePath(`/clientes/${clientId}/establecimientos/${establishmentId}`);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { success: false, error: "Error al asignar el colaborador" };
  }
}
```

---

## 7. React Query Hooks

### `_hooks/use-clients.ts`

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { PaginatedClientsResponse, ClientQueryParams } from "@/@core";

export function useClients(params: ClientQueryParams = {}) {
  return useQuery<PaginatedClientsResponse>({
    queryKey: ["clients", params],
    queryFn: async () => {
      const { data } = await api.get("/clients", { params });
      return data;
    },
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}
```

### `_hooks/use-client.ts`

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Client } from "@/@core";

export function useClient(id: string) {
  return useQuery<Client>({
    queryKey: ["clients", id],
    queryFn: async () => {
      const { data } = await api.get(`/clients/${id}`);
      return data;
    },
    staleTime: 60_000,
    enabled: !!id,
  });
}
```

### `_hooks/use-representatives.ts`

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { ClientRepresentative } from "@/@core";

export function useRepresentatives(clientId: string) {
  return useQuery<ClientRepresentative[]>({
    queryKey: ["clients", clientId, "representatives"],
    queryFn: async () => {
      const { data } = await api.get(`/clients/${clientId}/representatives`);
      return data;
    },
    staleTime: 60_000,
    enabled: !!clientId,
  });
}
```

### `_hooks/use-establishments.ts`

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { Establishment } from "@/@core";

export function useEstablishments(clientId: string) {
  return useQuery<Establishment[]>({
    queryKey: ["clients", clientId, "establishments"],
    queryFn: async () => {
      const { data } = await api.get(`/clients/${clientId}/establishments`);
      return data;
    },
    staleTime: 60_000,
    enabled: !!clientId,
  });
}
```

### `_hooks/use-contracts.ts`

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { ClientContract } from "@/@core";

export function useContracts(clientId: string, establishmentId: string) {
  return useQuery<ClientContract[]>({
    queryKey: ["clients", clientId, "establishments", establishmentId, "contracts"],
    queryFn: async () => {
      const { data } = await api.get(
        `/clients/${clientId}/establishments/${establishmentId}/contracts`,
      );
      return data;
    },
    staleTime: 60_000,
    enabled: !!clientId && !!establishmentId,
  });
}
```

### `_hooks/use-establishment-staff.ts`

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib";
import type { StaffAssignment } from "@/@core";

export function useEstablishmentStaff(clientId: string, establishmentId: string) {
  return useQuery<StaffAssignment[]>({
    queryKey: ["clients", clientId, "establishments", establishmentId, "staff"],
    queryFn: async () => {
      const { data } = await api.get(
        `/clients/${clientId}/establishments/${establishmentId}/staff`,
      );
      return data;
    },
    staleTime: 30_000,
    enabled: !!clientId && !!establishmentId,
  });
}
```

---

## 8. Páginas RSC (Next.js 15 — Async Params)

### `page.tsx` — Listado

```typescript
// src/app/(admin)/clientes/page.tsx
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ClientTable } from './_components/ClientTable';
import { TableSkeleton } from '@/components/ui/table-skeleton';
import { BreadcrumbSetter } from '@/components/sidebar/breadcrumb-setter';

export const metadata: Metadata = {
  title: 'Clientes | Vyma Admin',
  description: 'Gestión de cuentas corporativas y empresas cliente',
};

export default function ClientesPage() {
  return (
    <div className="space-y-6 p-6">
      <BreadcrumbSetter
        items={[{ title: 'Clientes', url: '/clientes' }, { title: 'Gestión de Clientes' }]}
      />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Clientes / Empresas
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestión de cuentas corporativas y contratos B2B
          </p>
        </div>
      </div>
      <Suspense fallback={<TableSkeleton />}>
        <ClientTable />
      </Suspense>
    </div>
  );
}
```

### `[id]/page.tsx` — Detalle con `generateMetadata`

```typescript
// src/app/(admin)/clientes/[id]/page.tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { api } from '@/lib';
import { ClientDetailCard } from '../_components/ClientDetailCard';
import { BreadcrumbSetter } from '@/components/sidebar/breadcrumb-setter';
import type { Client } from '@/@core';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions);
    const { data } = await api.get<Client>(`/clients/${id}`, {
      headers: { Authorization: `Bearer ${session?.accessToken}` },
    });
    const name = data.fantasyName ?? data.businessName;
    return { title: `${name} | Clientes | Vyma Admin` };
  } catch {
    return { title: 'Cliente | Clientes | Vyma Admin' };
  }
}

export default async function ClientDetailPage({ params }: PageProps) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  let client: Client;
  try {
    const { data } = await api.get<Client>(`/clients/${id}`, {
      headers: { Authorization: `Bearer ${session?.accessToken}` },
    });
    client = data;
  } catch {
    notFound();
  }

  const clientName = client.fantasyName ?? client.businessName;

  return (
    <div className="space-y-6 p-6">
      <BreadcrumbSetter
        items={[{ title: 'Clientes', url: '/clientes' }, { title: clientName }]}
      />
      <ClientDetailCard client={client} />
    </div>
  );
}
```

---

## 9. Fragmentos de Componentes Clave

### `ClientTypeBadge.tsx`

```tsx
// src/app/(admin)/clientes/_components/ClientTypeBadge.tsx
import { cn } from "@/lib/utils";
import { ClientType } from "@/@core";

const typeConfig: Record<ClientType, { label: string; className: string }> = {
  [ClientType.PERSONA_JURIDICA]: {
    label: "Persona Jurídica",
    className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
  [ClientType.PERSONA_FISICA]: {
    label: "Persona Física",
    className: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  },
};

export function ClientTypeBadge({ type }: { type: ClientType }) {
  const { label, className } = typeConfig[type];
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

### `ContractStatusBadge.tsx`

```tsx
// src/app/(admin)/clientes/_components/ContractStatusBadge.tsx
import { cn } from "@/lib/utils";
import { ContractStatus } from "@/@core";

const statusConfig: Record<ContractStatus, { label: string; className: string }> = {
  [ContractStatus.ACTIVO]: {
    label: "Activo",
    className: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  },
  [ContractStatus.VENCIDO]: {
    label: "Vencido",
    className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  },
  [ContractStatus.RENOVANDO]: {
    label: "Renovando",
    className: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  },
  [ContractStatus.CANCELADO]: {
    label: "Cancelado",
    className: "bg-slate-100 text-slate-500 dark:bg-slate-800/40 dark:text-slate-400",
  },
};

export function ContractStatusBadge({ status }: { status: ContractStatus }) {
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

### `DeleteClientDialog.tsx`

```tsx
// src/app/(admin)/clientes/_components/DeleteClientDialog.tsx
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
import { deleteClient } from "../_actions/delete-client";

interface Props {
  clientId: string;
  clientName: string;
}

export function DeleteClientDialog({ clientId, clientName }: Props) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deleteClient(clientId);
      if (result.success) {
        toast.success(`${clientName} fue eliminado correctamente`);
        router.push("/clientes");
      } else {
        toast.error(result.error ?? "Error al eliminar el cliente");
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
          <AlertDialogTitle>Eliminar a {clientName}</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción realiza una eliminación lógica del cliente. El registro quedará desactivado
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

| Aspecto                | Implementación                                                                                                  |
| :--------------------- | :-------------------------------------------------------------------------------------------------------------- |
| **Roles permitidos**   | `ADMIN`, `MANAGER` — verificado en cada Server Action via `getAuthHeaders()`                                    |
| **Eliminación lógica** | Backend setea `deletedAt = now()`; frontend navega a listado post-delete                                        |
| **RUC único (409)**    | Backend retorna `409 Conflict`; frontend muestra toast de error descriptivo                                     |
| **Middleware**         | Rutas `(admin)` protegidas por `src/middleware.ts` existente                                                    |
| **Auditoría**          | Eventos `client.created`, `client.updated`, `establishment.created`, `contract.created` gestionados por backend |

---

## 11. Consideraciones de Rendimiento

| Técnica                         | Justificación                                                             |
| :------------------------------ | :------------------------------------------------------------------------ |
| RSC page + Client components    | Primera carga sin loading state visible; interactividad delegada a Client |
| React Query + `placeholderData` | Evita parpadeo al cambiar filtros/página en el listado                    |
| `staleTime` diferenciado        | 30s para listados (alta frecuencia), 60s para detalle y sub-entidades     |
| `revalidatePath` post-mutación  | Invalida caché RSC tras cada Server Action exitoso                        |
| Tabs lazy-rendered              | Representantes, Establecimientos y Contratos se cargan al activar su tab  |
| `Suspense` granular             | Header visible inmediatamente; skeleton solo en tabla                     |

---

## 12. Plan de Implementación por Capas

### Capa 1 — Contratos y Tipos

- [ ] `src/@core/types/clients.types.ts` — Enums + interfaces espejo del backend
- [ ] Exportar tipos desde `src/@core/index.ts`
- [ ] `src/app/(admin)/clientes/_types/index.ts` — Zod schemas + tipos inferidos

### Capa 2 — Server Actions

- [ ] `_actions/create-client.ts`
- [ ] `_actions/update-client.ts`
- [ ] `_actions/delete-client.ts`
- [ ] `_actions/create-representative.ts`
- [ ] `_actions/update-representative.ts`
- [ ] `_actions/delete-representative.ts`
- [ ] `_actions/create-establishment.ts`
- [ ] `_actions/update-establishment.ts`
- [ ] `_actions/delete-establishment.ts`
- [ ] `_actions/create-contract.ts`
- [ ] `_actions/update-contract.ts`
- [ ] `_actions/delete-contract.ts`
- [ ] `_actions/assign-staff.ts`
- [ ] `_actions/unassign-staff.ts`

### Capa 3 — React Query Hooks

- [ ] `_hooks/use-clients.ts`
- [ ] `_hooks/use-client.ts`
- [ ] `_hooks/use-representatives.ts`
- [ ] `_hooks/use-establishments.ts`
- [ ] `_hooks/use-establishment.ts`
- [ ] `_hooks/use-contracts.ts`
- [ ] `_hooks/use-establishment-staff.ts`

### Capa 4 — Componentes Client

- [ ] `_components/ClientTypeBadge.tsx`
- [ ] `_components/ContractStatusBadge.tsx`
- [ ] `_components/ClientTable.tsx` — tabla con filtros (tipo, búsqueda), paginación y acciones
- [ ] `_components/ClientForm.tsx` — formulario multi-sección RHF + Zod (condicional PF/PJ)
- [ ] `_components/ClientDetailCard.tsx` — vista perfil 1/3+2/3 con tabs
- [ ] `_components/DeleteClientDialog.tsx`
- [ ] `_components/RepresentativeList.tsx`
- [ ] `_components/RepresentativeForm.tsx`
- [ ] `_components/DeleteRepresentativeDialog.tsx`
- [ ] `_components/EstablishmentList.tsx`
- [ ] `_components/EstablishmentForm.tsx` — con campos geocerca opcionales
- [ ] `_components/DeleteEstablishmentDialog.tsx`
- [ ] `_components/ContractList.tsx` — con badges de estado
- [ ] `_components/ContractForm.tsx` — condicional Bolsa de Horas
- [ ] `_components/DeleteContractDialog.tsx`
- [ ] `_components/StaffAssignmentList.tsx`

### Capa 5 — Páginas RSC

- [ ] `page.tsx` — listado principal de clientes
- [ ] `loading.tsx` — skeleton de tabla
- [ ] `error.tsx` — pantalla de error con reset button
- [ ] `layout.tsx` — breadcrumb + nav
- [ ] `nuevo/page.tsx`
- [ ] `[id]/page.tsx` — detalle con `generateMetadata` + tabs
- [ ] `[id]/edit/page.tsx`
- [ ] `[id]/representantes/nuevo/page.tsx`
- [ ] `[id]/representantes/[repId]/edit/page.tsx`
- [ ] `[id]/establecimientos/nuevo/page.tsx`
- [ ] `[id]/establecimientos/[estId]/page.tsx`
- [ ] `[id]/establecimientos/[estId]/edit/page.tsx`
- [ ] `[id]/establecimientos/[estId]/contratos/nuevo/page.tsx`
- [ ] `[id]/establecimientos/[estId]/contratos/[conId]/edit/page.tsx`

---

## 13. Preguntas Abiertas

> [!IMPORTANT]
> Antes de iniciar la implementación, confirmar:

1. **¿Agregar `/clientes` al sidebar?** — Si es así, indicar posición en el menú de navegación.
2. **¿Mapa interactivo para geocerca en Fase 1?** — Se puede usar `react-leaflet` o inputs lat/lng simples para el MVP.
3. **¿El backend expone ya los endpoints `/api/v1/clients`?** — Verificar en `localhost:3100/api/v1/docs#/Clients`.
4. **¿IDs de cliente son UUID (`string`)?** — El RFC-013 define UUID para `Client`; el código usa `string` en consecuencia.

---

## 14. Próximos Pasos

1. **Aprobación de este RFC** — Confirmar preguntas abiertas de la Sección 13.
2. **`/develop-module`** — Implementar capa por capa siguiendo el plan de la Sección 12.
3. **RFC-005** _(futuro)_ — Dashboard de Cobertura Real-Time y Motor de Alertas (Fase 2 del PRD).
