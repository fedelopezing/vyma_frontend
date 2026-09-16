# RFC-005: Manejo Centralizado de Excepciones y Errores de API en Server Actions

## 1. Architectural Proposal & Justification

### 1.1 Problema Detectado

Actualmente, las Server Actions de la aplicación (como `createClient`, `updateClient`, `assignStaff`, etc.) capturan los errores en bloques `catch` genéricos y devuelven cadenas hardcodeadas como:

```typescript
catch (error) {
  unstable_rethrow(error);
  return { success: false, error: "Error al crear el cliente" };
}
```

Esto genera los siguientes problemas críticos en la experiencia de usuario y arquitectura:

1. **Pérdida del Mensaje del Backend:** Si NestJS responde con un error 400/409/422 (_ej: "El RUC 4484287-4 ya se encuentra registrado"_ o un array de validación de `class-validator`), el mensaje es descartado y la UI solo muestra un Toast genérico e inútil (_"Error al crear el cliente"_).
2. **Falta de Códigos de Estado y Tipificación:** La UI no puede distinguir entre un error de validación (400), un conflicto de duplicado (409), falta de permisos (403), sesión expirada (401) o caída del servidor (500).
3. **Código Duplicado:** Cada Server Action implementa su propia lógica de captura `try/catch` sin un criterio unificado.

### 1.2 Propuesta de Solución

Implementar una **Capa Centralizada de Normalización de Errores de API** (`src/lib/api-error.ts`) y un estándar unificado para los retornos de todas las Server Actions (`ActionResult<T>`).

```mermaid
graph TD
    A[Frontend UI / Formulario] -->|Llama Server Action| B[Server Action]
    B -->|Petición Axios| C[NestJS Backend API]
    C -->|Error 400/409/422/500 JSON| B
    B -->|Catch AxiosError| D[handleActionError Helper]
    D -->|Extrae statusCode, message, details, code| E[ActionResult Normalizado]
    E -->|Devuelve a la UI| A
    A -->|toast.error result.error / setError| F[Usuario visualiza error exacto]
```

---

## 2. Component Design & Type Contracts

### 2.1 Tipos Unificados (`src/@core/types/api-response.types.ts`)

```typescript
export interface ActionSuccess<T = unknown> {
  success: true;
  data: T;
}

export interface ActionError {
  success: false;
  statusCode: number;
  error: string; // Mensaje principal listo para mostrar en Toast o Alerta
  details?: string[] | Record<string, string[]>; // Detalle de campos con error
  code?: string; // Código de error de negocio (ej: 'DUPLICATE_RUC')
}

export type ActionResult<T = unknown> = ActionSuccess<T> | ActionError;
```

### 2.2 Utilidad de Extracción (`src/lib/api-error.ts`)

Esta utilidad:

1. Detecta si el error proviene de Axios (`isAxiosError`).
2. Extrae el `statusCode` HTTP real (`error.response?.status` o `500`).
3. Normaliza `error.response?.data?.message`:
   - Si es un `string`, lo utiliza directamente.
   - Si es un `array` de strings (típico de NestJS `ValidationPipe`), lo unifica en un mensaje legible y llena el campo `details`.
4. Si no hay conexión (red caída / `ECONNREFUSED`), genera un mensaje claro (_"No se pudo conectar con el servidor de Vyma"_).
5. Respeta el mecanismo de navegación de Next.js mediante `unstable_rethrow` para evitar interceptar redirects internos.

```typescript
import axios from "axios";
import { unstable_rethrow } from "next/navigation";
import type { ActionError } from "@/@core";

export function handleActionError(
  error: unknown,
  fallbackMessage = "Ocurrió un error inesperado",
): ActionError {
  // Re-lanzar errores de control de flujo de Next.js (redirects, notFound)
  unstable_rethrow(error);

  if (axios.isAxiosError(error)) {
    const statusCode = error.response?.status || 500;
    const responseData = error.response?.data;

    // Caso 1: Backend devuelve objeto con mensaje
    if (responseData) {
      const rawMessage = responseData.message || responseData.error;

      if (Array.isArray(rawMessage)) {
        return {
          success: false,
          statusCode,
          error: rawMessage.join(", "),
          details: rawMessage,
          code: responseData.code,
        };
      }

      if (typeof rawMessage === "string" && rawMessage.trim().length > 0) {
        return {
          success: false,
          statusCode,
          error: rawMessage,
          details: responseData.details,
          code: responseData.code,
        };
      }
    }

    // Caso 2: Sin respuesta del servidor (Network Error)
    if (error.request && !error.response) {
      return {
        success: false,
        statusCode: 503,
        error: "No se pudo conectar con el servidor. Verifica tu conexión a internet.",
      };
    }

    // Caso 3: Códigos de estado HTTP estándar
    switch (statusCode) {
      case 400:
        return {
          success: false,
          statusCode,
          error: "Solicitud inválida. Revisa los datos ingresados.",
        };
      case 401:
        return { success: false, statusCode, error: "Sesión no autorizada o expirada." };
      case 403:
        return {
          success: false,
          statusCode,
          error: "No tienes permisos suficientes para realizar esta acción.",
        };
      case 404:
        return { success: false, statusCode, error: "El recurso solicitado no fue encontrado." };
      case 409:
        return {
          success: false,
          statusCode,
          error: "Conflicto: El registro ya existe o está duplicado.",
        };
      case 500:
      default:
        return { success: false, statusCode, error: fallbackMessage };
    }
  }

  if (error instanceof Error) {
    return {
      success: false,
      statusCode: 500,
      error: error.message || fallbackMessage,
    };
  }

  return {
    success: false,
    statusCode: 500,
    error: fallbackMessage,
  };
}
```

---

## 3. Ejemplo de Uso en Server Actions

### `src/app/(admin)/clientes/_actions/create-client.ts`

```typescript
"use server";

import { revalidatePath } from "next/cache";
import { api, getAuthHeaders, handleActionError } from "@/lib";
import { ClientSchema, type ClientFormData } from "../_types";
import type { ActionResult } from "@/@core";

export async function createClient(data: ClientFormData): Promise<ActionResult<{ id: string }>> {
  const headers = await getAuthHeaders();

  const validated = ClientSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      statusCode: 422,
      error: "Datos de formulario inválidos",
      details: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const res = await api.post("/clients", validated.data, { headers });
    revalidatePath("/clientes");
    return { success: true, data: res.data };
  } catch (error) {
    return handleActionError(error, "Error al crear el cliente");
  }
}
```

---

## 4. UX/UI & Feedback en Formularios

Al recibir la respuesta en el componente cliente (`ClientForm`, `QuickClientSheet`):

```typescript
const result = await createClient(payload);

if (result.success) {
  toast.success("Cliente creado correctamente");
  router.push("/clientes");
} else {
  // Ahora result.error contiene el mensaje exacto del Backend (ej: "El RUC ya existe")
  toast.error(result.error);
}
```

---

## 5. Plan Secuencial de Implementación (`/develop-module`)

- [ ] **Capa 1 (Contratos):** Crear `src/@core/types/api-response.types.ts` y exportarlo desde `src/@core/index.ts`.
- [ ] **Capa 2 (Utilidad Core):** Implementar `src/lib/api-error.ts` y exportar `handleActionError` en `src/lib/index.ts`.
- [ ] **Capa 3 (Refactor Server Actions):**
  - [ ] `src/app/(admin)/clientes/_actions/create-client.ts`
  - [ ] `src/app/(admin)/clientes/_actions/update-client.ts`
  - [ ] `src/app/(admin)/clientes/_actions/delete-client.ts`
  - [ ] Resto de Server Actions del módulo Clientes (`representantes`, `establecimientos`, `contratos`).
- [ ] **Capa 4 (Verificación):** Probar el intento de crear un cliente con RUC duplicado o datos inválidos y verificar que el Toast muestra el mensaje real provisto por NestJS.
