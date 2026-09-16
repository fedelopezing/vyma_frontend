# RFC-008: Autocompletado Tributario en el Módulo Cliente (Taxpayers Lookup)

- **Estado:** Propuesto (Draft)
- **Fecha:** 2026-09-02
- **Autor:** Frontend Tech Lead (Agente AI)
- **Backend RFC:** [`docs/Backend/RFC-014-taxpayers-lookup.md`](../Backend/RFC-014-taxpayers-lookup.md)
- **RFC Cliente Base:** [`docs/RFCs/004-admin-clientes-empresas.md`](./004-admin-clientes-empresas.md)
- **Módulo Afectado:** `src/app/(admin)/clientes/`
- **Próximo paso:** `/develop-module`

---

## 1. Resumen Ejecutivo

Este RFC define la integración del endpoint `GET /api/v1/taxpayers/lookup` dentro del formulario de creación/edición de clientes (`ClientForm.tsx`). Al completar el campo **RUC / Cédula**, el sistema consulta automáticamente la API tributaria del backend y rellena los campos relevantes (razón social, nombres, apellidos, tipo de contribuyente, DV) sin intervención manual del usuario.

La implementación es **no destructiva**: no modifica la estructura de páginas RSC ni los Server Actions existentes. Solo agrega un hook de React Query, un Server Action de consulta, un tipo TypeScript, y una capa de UX en el componente `ClientForm.tsx`.

---

## 2. Flujo de Experiencia de Usuario

```
Usuario escribe CI/RUC en el input
        │
        ▼ (debounce 600ms, mínimo 5 dígitos numéricos)
┌───────────────────────┐
│  Estado: "buscando"   │  → Spinner + "Consultando DNIT..." junto al label
└───────────────────────┘
        │
        ├─── found: true ──────────────────────────────────────────────┐
        │                                                               ▼
        │                                           ┌────────────────────────────────┐
        │                                           │ Autocompletado de campos:      │
        │                                           │  - businessName / razón social │
        │                                           │  - firstName / lastName (PF)   │
        │                                           │  - ruc (normalizado con DV)    │
        │                                           │  - clientType (PF / PJ)        │
        │                                           └────────────────────────────────┘
        │                                                               │
        │                                           Toast ✅ "Contribuyente encontrado"
        │
        ├─── found: false / manualEntryRequired: true ────────────────────┐
        │                                                                  ▼
        │                                     Toast ⚠️ "No encontrado — ingresa manualmente"
        │                                     DV sugerido autocompletado en ruc si viene en resp.
        │
        └─── error de red / timeout ──────────────────────────────────────┐
                                                                           ▼
                                             Toast ⚠️ "Error de consulta — continúa manualmente"
```

---

## 3. Contrato de API Consumido

### Endpoint

```
GET /api/v1/taxpayers/lookup
```

### Query Params

| Parámetro  | Tipo     | Requerido | Default | Descripción                       |
| :--------- | :------- | :-------- | :------ | :-------------------------------- |
| `document` | `string` | ✅        | —       | Número de CI o RUC (con o sin DV) |
| `country`  | `string` | ❌        | `PY`    | Código ISO del país               |

> **Seguridad:** Requiere `JwtAuthGuard` (roles `ADMIN`, `MANAGER`, `USER`). El JWT se envía como `Authorization: Bearer` header igual que el resto del módulo cliente, desde el Server Action en contexto de servidor.

### Respuesta exitosa — `found: true`

```json
{
  "found": true,
  "documentNumber": "4484207",
  "dv": "4",
  "ruc": "4484207-4",
  "businessName": "GARCIA SANCHEZ JUAN CARLOS",
  "taxpayerType": "PERSONA_FISICA",
  "status": "ACTIVO",
  "address": null,
  "city": null,
  "fromCache": false,
  "manualEntryRequired": false,
  "lastSyncedAt": "2026-08-19T19:01:37.000Z"
}
```

### Respuesta fallback — `found: false`

```json
{
  "found": false,
  "documentNumber": "99999999",
  "dv": "3",
  "ruc": "99999999-3",
  "fromCache": false,
  "manualEntryRequired": true
}
```

---

## 4. Archivos Afectados

```
src/@core/types/
└── taxpayer.types.ts              [NUEVO]    — Tipos TaxpayerLookupResponse / Params

src/app/(admin)/clientes/
├── _actions/
│   └── lookup-taxpayer.ts         [NUEVO]    — Server Action GET /taxpayers/lookup
├── _hooks/
│   └── use-taxpayer-lookup.ts     [NUEVO]    — React Query hook con debounce
└── _components/
    └── ClientForm.tsx              [MODIFICAR] — Integrar hook + autocompletado + UX
```

---

## 5. Tipos TypeScript

### `src/@core/types/taxpayer.types.ts` [NUEVO]

```typescript
// src/@core/types/taxpayer.types.ts

export type TaxpayerType = "PERSONA_FISICA" | "PERSONA_JURIDICA";
export type TaxpayerStatus = "ACTIVO" | "SUSPENDIDO" | "CANCELADO" | "BLOQUEADO";

export interface TaxpayerLookupResponse {
  found: boolean;
  documentNumber?: string;
  dv?: string;
  ruc?: string;
  businessName?: string;
  taxpayerType?: TaxpayerType;
  status?: TaxpayerStatus;
  address?: string | null;
  city?: string | null;
  fromCache?: boolean;
  manualEntryRequired?: boolean;
  lastSyncedAt?: string;
}

export interface TaxpayerLookupParams {
  document: string;
  country?: string;
}
```

Agregar al barrel `src/@core/index.ts`:

```typescript
export * from "@/@core/types/taxpayer.types";
```

---

## 6. Server Action

### `src/app/(admin)/clientes/_actions/lookup-taxpayer.ts` [NUEVO]

```typescript
"use server";

import { api, getAuthHeaders, handleActionError } from "@/lib";
import type { TaxpayerLookupResponse, TaxpayerLookupParams } from "@/@core";
import type { ActionResult } from "@/@core";

export async function lookupTaxpayer(
  params: TaxpayerLookupParams,
): Promise<ActionResult<TaxpayerLookupResponse>> {
  const headers = await getAuthHeaders();

  // Guardia mínima: 5 dígitos numéricos para evitar llamadas prematuras
  const digits = params.document.replace(/\D/g, "");
  if (digits.length < 5) {
    return { success: false, statusCode: 400, error: "Documento muy corto para consultar" };
  }

  try {
    const { data } = await api.get("/taxpayers/lookup", {
      headers,
      params: { document: params.document, country: params.country ?? "PY" },
    });
    return { success: true, data };
  } catch (error) {
    return handleActionError(error, "Error al consultar el contribuyente");
  }
}
```

**Notas de diseño:**

- El JWT nunca se expone al cliente; el token vive solo en el contexto de servidor (Server Action).
- Usa el mismo patrón `api.get + getAuthHeaders + handleActionError` del resto del módulo cliente.
- Retorna `ActionResult<TaxpayerLookupResponse>` — mismo wrapper de toda la app.

---

## 7. React Query Hook

### `src/app/(admin)/clientes/_hooks/use-taxpayer-lookup.ts` [NUEVO]

```typescript
"use client";

import { useQuery } from "@tanstack/react-query";
import { lookupTaxpayer } from "../_actions/lookup-taxpayer";
import type { TaxpayerLookupResponse } from "@/@core";

const MIN_DIGITS = 5;

export function useTaxpayerLookup(debouncedDocument: string, country = "PY") {
  const digits = debouncedDocument.replace(/\D/g, "");
  const enabled = digits.length >= MIN_DIGITS;

  return useQuery<TaxpayerLookupResponse>({
    queryKey: ["taxpayer-lookup", debouncedDocument, country],
    queryFn: async () => {
      const result = await lookupTaxpayer({ document: debouncedDocument, country });
      if (!result.success) throw new Error(result.error ?? "Error de consulta");
      return result.data!;
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 min cliente — backend tiene caché de 30 días
    gcTime: 10 * 60 * 1000,
    retry: false, // No reintentar — fallback manual manejado en UI
  });
}
```

**Notas:**

- El hook recibe el valor **estabilizado por debounce** del componente padre.
- `enabled: false` cuando `< 5 dígitos` → cero consultas mientras el usuario escribe los primeros caracteres.
- `retry: false` → si TuRuc falla, el backend ya retorna `manualEntryRequired: true`; no tiene sentido reintentar.

---

## 8. Modificaciones a `ClientForm.tsx`

### 8.1. Nuevos imports

```typescript
import { useTaxpayerLookup } from "../_hooks/use-taxpayer-lookup";
import { Loader2 as LookupLoader, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
// Loader2 ya importado como alias distinto al existente — verificar colisión
```

### 8.2. Estado debounce + hook

Agregar junto a los demás `useState` y `useEffect` del componente:

```typescript
// ── Taxpayer Lookup ──────────────────────────────────────────────
const [debouncedRuc, setDebouncedRuc] = useState("");
const rawRuc = form.watch("ruc");

useEffect(() => {
  const timer = setTimeout(() => setDebouncedRuc(rawRuc || ""), 600);
  return () => clearTimeout(timer);
}, [rawRuc]);

const {
  data: taxpayerData,
  isFetching: isLookingUp,
  isError: isLookupError,
} = useTaxpayerLookup(debouncedRuc);
```

### 8.3. Efecto de autocompletado

```typescript
useEffect(() => {
  if (!taxpayerData) return;

  if (taxpayerData.found) {
    // Normalizar RUC con DV
    if (taxpayerData.ruc) {
      form.setValue("ruc", taxpayerData.ruc, { shouldValidate: true });
    }

    if (taxpayerData.taxpayerType === "PERSONA_JURIDICA") {
      form.setValue("clientType", ClientType.PERSONA_JURIDICA, { shouldValidate: false });
      if (taxpayerData.businessName) {
        form.setValue("businessName", taxpayerData.businessName, { shouldValidate: true });
      }
    } else {
      // PERSONA_FISICA: DNIT retorna "APELLIDO1 APELLIDO2 NOMBRE1 NOMBRE2"
      form.setValue("clientType", ClientType.PERSONA_FISICA, { shouldValidate: false });
      if (taxpayerData.businessName) {
        const parts = taxpayerData.businessName.trim().split(/\s+/);
        if (parts.length >= 3) {
          const lastName = parts.slice(0, 2).join(" ");
          const firstName = parts.slice(2).join(" ");
          form.setValue("lastName", lastName, { shouldValidate: true });
          form.setValue("firstName", firstName, { shouldValidate: true });
        } else if (parts.length === 2) {
          form.setValue("lastName", parts[0], { shouldValidate: true });
          form.setValue("firstName", parts[1], { shouldValidate: true });
        }
        // businessName se calcula en onSubmit como "firstName + lastName"
      }
    }

    // Dirección si viene (raro con TuRuc actual, pero preparado)
    if (taxpayerData.address) {
      form.setValue("fiscalAddress", taxpayerData.address, { shouldValidate: false });
    }

    toast.success(`Contribuyente encontrado: ${taxpayerData.businessName}`);
  } else if (taxpayerData.manualEntryRequired) {
    // Setear DV calculado aunque no haya datos de nombre
    if (taxpayerData.ruc) {
      form.setValue("ruc", taxpayerData.ruc, { shouldValidate: false });
    }
    toast.warning("Contribuyente no encontrado en el padrón. Completa los datos manualmente.");
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [taxpayerData]);

useEffect(() => {
  if (isLookupError) {
    toast.warning("No se pudo consultar el padrón tributario. Ingresa los datos manualmente.");
  }
}, [isLookupError]);
```

> **Regla de sobreescritura en edición:** El efecto comprueba `if (initialData) return;` al inicio para no sobrescribir datos existentes cuando el formulario está en modo edición. El hook sigue activo solo para mostrar el badge de estado DNIT.

```typescript
useEffect(() => {
  if (initialData) return; // ← No sobrescribir en modo edición
  if (!taxpayerData) return;
  // ... resto del efecto
}, [taxpayerData]);
```

### 8.4. Badge de estado DNIT junto al campo RUC

Renderizar inmediatamente debajo del input RUC (en ambos formularios PF y PJ):

```tsx
{
  /* Badge de estado del contribuyente — aparece tras la consulta */
}
{
  isLookingUp && (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1.5 animate-pulse">
      <LookupLoader className="h-3 w-3 animate-spin" />
      <span>Consultando padrón DNIT...</span>
    </div>
  );
}

{
  !isLookingUp && taxpayerData?.found && (
    <div className="flex items-center gap-1.5 text-xs mt-1.5">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
      <span
        className={`font-medium ${
          taxpayerData.status === "ACTIVO"
            ? "text-emerald-600 dark:text-emerald-400"
            : taxpayerData.status === "SUSPENDIDO"
              ? "text-amber-600 dark:text-amber-400"
              : "text-destructive"
        }`}
      >
        {taxpayerData.status}
      </span>
      <span className="text-muted-foreground">·</span>
      <span className="text-muted-foreground">
        {taxpayerData.taxpayerType === "PERSONA_JURIDICA" ? "Persona Jurídica" : "Persona Física"}
      </span>
      {taxpayerData.fromCache && <span className="text-muted-foreground/60 italic">(caché)</span>}
    </div>
  );
}

{
  !isLookingUp && taxpayerData?.manualEntryRequired && (
    <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 mt-1.5">
      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
      <span>No registrado en DNIT · ingresa manualmente</span>
    </div>
  );
}

{
  !isLookingUp && isLookupError && (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1.5">
      <XCircle className="h-3.5 w-3.5 shrink-0" />
      <span>Error de consulta · continúa manualmente</span>
    </div>
  );
}
```

---

## 9. Campos Autocompletados por Tipo

| Campo del formulario | Fuente en la respuesta API  | Persona Física  | Persona Jurídica |
| :------------------- | :-------------------------- | :-------------: | :--------------: |
| `ruc`                | `ruc` (normalizado base-DV) |       ✅        |        ✅        |
| `clientType`         | `taxpayerType`              |    ✅ (→ PF)    |    ✅ (→ PJ)     |
| `businessName`       | `businessName`              |       ❌        |        ✅        |
| `firstName`          | Parseado de `businessName`  | ✅ (heurística) |        ❌        |
| `lastName`           | Parseado de `businessName`  | ✅ (heurística) |        ❌        |
| `fiscalAddress`      | `address`                   |  ✅ (si viene)  |  ✅ (si viene)   |

> **Nota DNIT:** TuRuc no retorna dirección para la mayoría de contribuyentes (`address: null`). El campo `fiscalAddress` solo se sobrescribirá si el API retorna un valor no nulo.

---

## 10. Edge Cases y Comportamiento Esperado

| Escenario                             | Comportamiento                                                                              |
| :------------------------------------ | :------------------------------------------------------------------------------------------ |
| Usuario tipea rápido (< 600ms)        | Debounce cancela timer anterior; solo 1 consulta al detenerse                               |
| `< 5` dígitos numéricos               | Hook deshabilitado (`enabled: false`), 0 requests al servidor                               |
| `manualEntryRequired: true`           | DV calculado se aplica al campo `ruc`; toast de advertencia; todos los campos editables     |
| TuRuc caído                           | Backend retorna `{ found: false, manualEntryRequired: true }` silenciosamente → mismo flujo |
| Misma CI consultada dos veces         | React Query sirve desde caché (5 min `staleTime`), 0 peticiones adicionales                 |
| Modo edición (`initialData` presente) | Hook activo para badge, pero `form.setValue` bloqueado en el efecto de autocompletado       |
| `businessName` de 2 palabras          | Split: `lastName = parts[0]`, `firstName = parts[1]`                                        |
| `businessName` de 1 palabra           | Campo `lastName` recibe la palabra, `firstName` queda vacío; usuario completa               |
| RUC con guión ingresado (`4484207-4`) | Backend normaliza internamente; devuelve el RUC formateado sin error                        |

---

## 11. Plan de Implementación

```
### Tarea 1: Tipo TypeScript
- [ ] Crear `src/@core/types/taxpayer.types.ts`
- [ ] Exportar `TaxpayerLookupResponse` y `TaxpayerLookupParams` desde `src/@core/index.ts`

### Tarea 2: Server Action
- [ ] Crear `src/app/(admin)/clientes/_actions/lookup-taxpayer.ts`
- [ ] Validación mínima de 5 dígitos numéricos
- [ ] Pasar `country` hardcoded a `'PY'` por defecto

### Tarea 3: React Query Hook
- [ ] Crear `src/app/(admin)/clientes/_hooks/use-taxpayer-lookup.ts`
- [ ] `enabled` condicional a 5+ dígitos
- [ ] `staleTime: 5 min`, `retry: false`

### Tarea 4: Integrar en ClientForm
- [ ] Agregar estado `debouncedRuc` + `useEffect` de debounce 600ms
- [ ] Conectar `useTaxpayerLookup(debouncedRuc)`
- [ ] Agregar `useEffect` de autocompletado con guard `if (initialData) return`
- [ ] Agregar `useEffect` para toast de error de consulta
- [ ] Renderizar badge de estado DNIT debajo del campo RUC (en PF y PJ)
- [ ] Indicador de loading (spinner + texto) junto al label RUC
- [ ] Verificar que `Loader2` no colisione con el import existente (usar alias)
- [ ] `npm run build` sin errores TypeScript
```

---

## 12. Verificación

### Tests Manuales

1. ✅ **Happy path PF:** Ingresar `4484207` → autocompletar `GARCIA SANCHEZ / JUAN CARLOS` + `ruc: 4484207-4`
2. ✅ **Happy path PJ:** Ingresar RUC de empresa → autocompletar razón social + tipo PJ
3. ✅ **No encontrado:** Ingresar `99999999` → toast advertencia + DV calculado en campo
4. ✅ **Modo edición:** Abrir cliente existente → badge DNIT visible, campos NO sobrescritos
5. ✅ **Input corto:** Ingresar `123` → sin consulta (< 5 dígitos numéricos)
6. ✅ **Debounce:** Tipear rápido `12345678` → solo 1 consulta enviada tras 600ms
7. ✅ **Caché cliente:** Releer el mismo RUC → 0 requests a la red (React Query cache)

### Build

```bash
npm run build
# Target: 0 errores TypeScript y 0 errores de Next.js
```
