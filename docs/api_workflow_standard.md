# Estándar de Comunicación Frontend-Backend: CRUD y Gestión de Tokens

Este documento define la arquitectura y el estándar de codificación para realizar operaciones CRUD (Create, Read, Update, Delete) desde el Frontend (Next.js 15+, React 19) hacia el Backend (NestJS), detallando cómo se propaga y administra el **token de autorización Bearer** tanto en el cliente como en el servidor.

---

## 🔑 La Regla de Oro del Token de Autorización

La forma de enviar el token depende de **dónde** se ejecuta el código:

| Entorno de Ejecución                           | Método de Envío del Token                                                                                                                                        | Ejemplo de Uso                                           |
| :--------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------- |
| **Cliente** (Navegador / `"use client"`)       | **Automático:** El interceptor de Axios (`src/lib/axios.ts`) busca la sesión activa en `/api/auth/session` e inyecta el `Authorization` header en cada petición. | Consultas de tablas, filtros dinámicos (`useQuery`).     |
| **Servidor** (Server Actions / `"use server"`) | **Manual:** Se debe obtener la sesión del servidor usando `auth()` e inyectar el header `Authorization` explícitamente en la configuración de Axios.             | Formularios de creación, edición y borrado de entidades. |

---

## 🛠️ Implementación de un CRUD Estándar: "Servicios"

Tomaremos como ejemplo la entidad `Service` (Servicios de un centro).

### 1. Modelos y Esquemas de Validación (`service.types.ts`)

```typescript
import { z } from "zod";

// Esquema Zod para validación en formularios y Server Actions
export const ServiceSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  durationMinutes: z.number().min(5, "La duración mínima es de 5 minutos"),
  price: z.number().min(0, "El precio no puede ser negativo"),
});

export type ServiceFormData = z.infer<typeof ServiceSchema>;

export type Service = ServiceFormData & {
  id: string;
  createdAt: string;
};
```

---

### 2. Operación READ (Lectura en Cliente - Token Automático)

Para la lectura de datos dinámica (con filtros y paginación), delegamos en TanStack **React Query** en el cliente. El token se inyecta de forma transparente gracias a los interceptores de Axios.

#### Acción de Lectura (`services.actions.ts`)

```typescript
// Archivo de peticiones puras de cliente/servidor (sin "use server" al inicio si se usa en ambos)
import { api } from "@/lib/axios";
import type { Service } from "./service.types";

export async function getServices(searchTerm = ""): Promise<Service[]> {
  // El token se inyectará automáticamente en el cliente vía interceptor de Axios
  const { data } = await api.get<Service[]>(`/services?name=${searchTerm}`);
  return data;
}
```

#### Hook de React Query (`useServices.ts`)

```typescript
import { useQuery } from "@tanstack/react-query";
import { getServices } from "./services.actions";
import type { Service } from "./service.types";

export function useServices(searchTerm: string) {
  return useQuery<Service[]>({
    queryKey: ["services", searchTerm],
    queryFn: () => getServices(searchTerm),
    staleTime: 1000 * 60 * 5, // 5 minutos de caché
  });
}
```

---

### 3. Operaciones WRITE (Escritura en Servidor - Token Manual)

Para operaciones que mutan datos (Create, Update, Delete), utilizamos **Server Actions**. Al ejecutarse en el servidor de Next.js, debemos recuperar la sesión de manera asíncrona usando `auth()` e inyectar el token Bearer en Axios de forma manual.

#### Acciones de Escritura (`services.actions.ts`)

```typescript
"use server";

import { api } from "@/lib/axios";
import { auth } from "@/lib/auth";
import { unstable_rethrow } from "next/navigation";
import { ServiceSchema, type ServiceFormData } from "./service.types";

/**
 * Helper interno para obtener headers con token desde la sesión del servidor
 */
async function getAuthHeaders() {
  const session = await auth();
  if (!session?.accessToken) {
    throw new Error("No autorizado. Inicie sesión nuevamente.");
  }
  return {
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
    },
  };
}

// CREATE (Crear Servicio)
export async function createServiceAction(
  formData: ServiceFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    // 1. Validar el payload en el servidor
    const validatedData = ServiceSchema.parse(formData);

    // 2. Obtener headers autenticados
    const authHeaders = await getAuthHeaders();

    // 3. Petición POST al Backend enviando el token
    await api.post("/services", validatedData, authHeaders);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Error al crear el servicio",
    };
  }
}

// UPDATE (Actualizar Servicio)
export async function updateServiceAction(
  id: string,
  formData: ServiceFormData,
): Promise<{ success: boolean; error?: string }> {
  try {
    const validatedData = ServiceSchema.parse(formData);
    const authHeaders = await getAuthHeaders();

    // Petición PUT al Backend
    await api.put(`/services/${id}`, validatedData, authHeaders);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Error al actualizar el servicio",
    };
  }
}

// DELETE (Borrar Servicio)
export async function deleteServiceAction(
  id: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const authHeaders = await getAuthHeaders();

    // Petición DELETE al Backend
    await api.delete(`/services/${id}`, authHeaders);
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Error al eliminar el servicio",
    };
  }
}
```

---

### 4. Capa de Lógica de Formulario (`useServiceForm.ts`)

Encapsula el estado del formulario (`react-hook-form`), el estado de la transición (`useTransition`) y las acciones posteriores al éxito (toasts, revalidación de caché, reseteo del formulario).

```typescript
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { ServiceSchema, type ServiceFormData } from "./service.types";
import { createServiceAction } from "./services.actions";

export function useServiceForm() {
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();

  const form = useForm<ServiceFormData>({
    resolver: zodResolver(ServiceSchema),
    defaultValues: { name: "", durationMinutes: 30, price: 0 },
  });

  const onSubmit = (data: ServiceFormData) => {
    startTransition(async () => {
      const response = await createServiceAction(data);

      if (response.success) {
        toast.success("Servicio creado exitosamente");
        // Revalidar el caché de React Query para que la tabla se actualice
        queryClient.invalidateQueries({ queryKey: ["services"] });
        form.reset();
      } else {
        toast.error(response.error || "Ocurrió un error");
      }
    });
  };

  return {
    form,
    isPending,
    onSubmit: form.handleSubmit(onSubmit),
  };
}
```

---

### 5. Componente Visual Presentacional (`ServiceForm.tsx`)

Un componente puramente visual y declarativo que consume la lógica del hook.

```tsx
"use client";

import { useServiceForm } from "./useServiceForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Loader2 } from "lucide-react";

export function ServiceForm() {
  const { form, isPending, onSubmit } = useServiceForm();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre del Servicio</FormLabel>
              <FormControl>
                <Input {...field} disabled={isPending} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Duración y Precio omitidos por brevedad */}

        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Guardar Servicio
        </Button>
      </form>
    </Form>
  );
}
```

---

## 🛡️ Lista de Verificación (Checklist) para Desarrollo CRUD

- [ ] ¿Las interfaces y validaciones de datos usan **Zod** y TypeScript estricto?
- [ ] ¿La lectura utiliza **React Query** (`useQuery`) en el cliente para aprovechar la caché?
- [ ] ¿La escritura (CUD) se maneja en **Server Actions** (`"use server"`)?
- [ ] En el servidor, ¿se recupera el token de sesión con `await auth()` y se envía manualmente en los headers de Axios?
- [ ] ¿Toda la lógica de formulario (estados, validaciones, mutate) está encapsulada en un hook custom (`use{Entity}Form`)?
- [ ] Tras una mutación exitosa, ¿se invalida la caché correspondiente con `queryClient.invalidateQueries`?
