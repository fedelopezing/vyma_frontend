# RFC-023: Asignación de Servicios a Contratos (Admin)

- **Estado:** DRAFT
- **Fecha:** 2026-09-16
- **Módulo Afectado:** `src/app/(admin)/clientes/`
- **RFC Relacionado:** RFC-023 (Backend), RFC-013 (Clientes y Establecimientos)

---

## 1. Contexto y Motivación

Basado en el **RFC-023 del Backend**, la asignación de servicios a establecimientos para tareas recurrentes (mensuales) se realiza a través de **Contratos**. Por lo tanto, el frontend debe permitir seleccionar un servicio al momento de crear o editar un contrato de un establecimiento, y enviar este `serviceId` al backend.

Además, se debe autocompletar o sugerir el precio base del servicio en el campo de monto del contrato.

---

## 2. Cambios Arquitectónicos

### A. Tipos en `@core`

Se actualizará la interfaz del contrato para soportar la relación con el servicio:

```typescript
// src/@core/types/client.ts (o donde esté definido ClientContract)
export interface ClientContract {
  // ... campos existentes
  serviceId?: number;
  service?: {
    id: number;
    name: string;
    price: number;
  };
}
```

### B. Zod Schema

Se actualizará el esquema de validación del formulario de contrato para incluir el `serviceId`.

```typescript
// src/app/(admin)/clientes/_types/index.ts
export const ClientContractSchema = z.object({
  // ...
  serviceId: z.coerce.number().positive("Debe seleccionar un servicio").optional(),
  // ...
});
```

---

## 3. Modificaciones en Componentes Client

### A. Formulario de Contrato (`ContractForm.tsx`)

1. **Obtención de Servicios:** Se usará React Query (`useQuery` o un hook existente `useServices`) para obtener la lista de servicios activos del tenant.
2. **Selector de Servicios:** Se agregará un `<Select>` o `<Combobox>` (usando shadcn/ui) en el formulario para seleccionar el servicio (`serviceId`).
3. **Autocompletado de Precio:** Al seleccionar un servicio, si el `monthlyAmount` está en 0 o vacío, se debe setear automáticamente el valor base del servicio seleccionado en el campo `monthlyAmount`.

### B. Listado de Contratos (`ContractList.tsx`)

1. **Columna Servicio:** Mostrar el nombre del servicio asignado en la tabla o tarjetas de contratos activos del establecimiento.

---

## 4. Modificaciones en Server Actions

### A. Creación y Actualización (`create-contract.ts`, `update-contract.ts`)

- Recibir `serviceId` en el payload de los Server Actions y enviarlo al endpoint del backend correspondiente (`POST /clients/:cId/establishments/:eId/contracts` y `PATCH ...`).

---

## 5. Plan de Implementación

### Tarea 1: Tipos y Esquemas

- [ ] Actualizar tipos base en `src/@core/` para incluir `serviceId` y `service`.
- [ ] Actualizar `ClientContractSchema` en `src/app/(admin)/clientes/_types/index.ts` agregando `serviceId`.

### Tarea 2: Obtención de Datos

- [ ] Crear o reutilizar hook para listar servicios activos (ej. `use-services.ts`).

### Tarea 3: Componentes de UI

- [ ] Actualizar `ContractForm.tsx` para incluir el selector de servicios y la lógica de autocompletado de precio.
- [ ] Actualizar `ContractList.tsx` para visualizar el servicio asignado a cada contrato.

### Tarea 4: Server Actions

- [ ] Modificar `create-contract.ts` para enviar `serviceId`.
- [ ] Modificar `update-contract.ts` para enviar `serviceId`.
