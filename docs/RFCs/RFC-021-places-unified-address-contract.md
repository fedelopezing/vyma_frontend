# RFC-021 — Unificacion de Contratos de Direccion (Frontend - Backend)

- **Estado:** Propuesto
- **Autor:** Principal Software Architect & Frontend Tech Lead
- **Fecha:** 2026-09-09
- **Modulos Afectados:** `@core/types/places`, `@core/types/clients`, `clientes/_types`, `clientes/_actions`, `clientes/_components`, `personal/_components`
- **Relacionado con:** RFC-019 (Places Geoapify) - RFC-020 (Places Entities)
- **Endpoint de referencia:** `GET /api/v1/places/search`

---

## 1. Resumen Ejecutivo

### 1.1 Contexto y Brecha Detectada

El backend ya tiene implementadas las RFCs 019 y 020:

- **RFC-019:** `PlacesModule` con `GeoapifyProvider` retornando un `PlaceResponseDto` enriquecido (13 campos).
- **RFC-020:** `AddressEmbedded` con `AddressDto` anidado en todas las entidades (`Client`, `Establishment`, `StaffMember`, etc.).

Sin embargo, el **frontend mantiene contratos desactualizados** con cinco problemas:

1. **`PlaceResponseDto` desactualizado en `@core`:** Solo tiene 6 campos vs. los 13 del backend.
2. **`Client` con campos legacy:** `fiscalDepartment`, `fiscalDistrict`, `fiscalLocality`, `fiscalNeighborhood`, `fiscalAddress` (planos).
3. **`Establishment` con direccion plana:** `address: string | null` en lugar de `address: AddressDto`.
4. **`EstablishmentSchema` y `ClientSchema` (Zod):** Validan campos legacy que el backend ya no acepta.
5. **`onSelect` en formularios:** Solo captura `lat` y `lon`, descartando los campos enriquecidos.

---

## 2. GAP Analysis

### 2.1 PlaceResponseDto — Frontend vs. Backend

| Campo          | Backend | Frontend `@core` |  Accion   |
| :------------- | :-----: | :--------------: | :-------: |
| `lat`          |   OK    |        OK        | Mantener  |
| `lon`          |   OK    |        OK        | Mantener  |
| `displayName`  |   OK    |        OK        | Mantener  |
| `addressLine1` |   OK    |      FALTA       |  Agregar  |
| `addressLine2` |   OK    |      FALTA       |  Agregar  |
| `street`       |   OK    |      FALTA       |  Agregar  |
| `housenumber`  |   OK    |      FALTA       |  Agregar  |
| `district`     |   OK    |      FALTA       |  Agregar  |
| `city`         |   OK    |        OK        | Mantener  |
| `state`        |   OK    |        OK        | Mantener  |
| `postcode`     |   OK    |      FALTA       |  Agregar  |
| `country`      |   OK    |        OK        | Mantener  |
| `resultType`   |   OK    |     `type?`      | Renombrar |

### 2.2 Establishment — Frontend vs. Backend

| Campo legacy                | Campo nuevo (AddressEmbedded)                 |       Accion       |
| :-------------------------- | :-------------------------------------------- | :----------------: |
| `address: string or null`   | `address.displayName`, `address.addressLine1` |    Refactorizar    |
| `latitude: number or null`  | `address.latitude`                            | Mover a AddressDto |
| `longitude: number or null` | `address.longitude`                           | Mover a AddressDto |

### 2.3 Client — Frontend vs. Backend

| Campo legacy            | Campo nuevo (prefix `fiscal_address`)        |   Accion   |
| :---------------------- | :------------------------------------------- | :--------: |
| `fiscalDepartment`      | `fiscalAddress.state`                        | Reemplazar |
| `fiscalDistrict`        | `fiscalAddress.district`                     | Reemplazar |
| `fiscalLocality`        | `fiscalAddress.city`                         | Reemplazar |
| `fiscalNeighborhood`    | `fiscalAddress.district`                     | Reemplazar |
| `fiscalAddress: string` | `fiscalAddress.displayName` / `addressLine1` | Reemplazar |

---

## 3. Contratos Actualizados

### 3.1 AddressDto — Tipo compartido

```typescript
// src/@core/types/places.types.ts

export interface AddressDto {
  displayName?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  street?: string | null;
  housenumber?: string | null;
  district?: string | null;
  city?: string | null;
  state?: string | null;
  postcode?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  resultType?: string | null;
}
```

> **Nota:** `PlaceResponseDto` usa `lat`/`lon` (Geoapify). `AddressDto` usa `latitude`/`longitude` (BD).

### 3.2 PlaceResponseDto — Actualizado

```typescript
// src/@core/types/places.types.ts

export interface PlaceResponseDto {
  lat: number;
  lon: number;
  displayName: string;
  addressLine1?: string;
  addressLine2?: string;
  street?: string;
  housenumber?: string;
  district?: string;
  city?: string;
  state?: string;
  postcode?: string;
  country?: string;
  resultType?: string; // antes: type?
}
```

### 3.3 Establishment — Tipo actualizado

```typescript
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
  locationReference: string | null;
  address: AddressDto; // reemplaza address:string + latitude + longitude
  geofenceRadiusMeters: number | null;
  accessSchedules: AccessSchedule[] | null;
  requiredPpe: string[] | null;
  createdAt: string;
  updatedAt: string;
}
```

### 3.4 Client — Tipo actualizado

```typescript
export interface Client {
  id: string;
  companyId: number;
  clientType: ClientType;
  ruc: string;
  businessName: string;
  fantasyName: string | null;
  taxCondition: TaxCondition;
  businessForm: BusinessForm | null;
  firstName: string | null;
  lastName: string | null;
  birthDate: string | null;
  emailPrimary: string | null;
  emailSecondary: string | null;
  phone: string | null;
  fiscalAddress: AddressDto; // reemplaza los 5 campos legacy fiscalXxx
  representatives?: ClientRepresentative[];
  establishments?: Establishment[];
  createdAt: string;
  updatedAt: string;
}
```

---

## 4. Zod Schemas Actualizados

### 4.1 AddressSchema — Nuevo schema compartido

```typescript
// src/app/(admin)/clientes/_types/index.ts

export const AddressSchema = z.object({
  displayName: z.string().max(255).nullable().optional(),
  addressLine1: z.string().max(255).nullable().optional(),
  addressLine2: z.string().max(255).nullable().optional(),
  street: z.string().max(150).nullable().optional(),
  housenumber: z.string().max(20).nullable().optional(),
  district: z.string().max(100).nullable().optional(),
  city: z.string().max(100).nullable().optional(),
  state: z.string().max(100).nullable().optional(),
  postcode: z.string().max(20).nullable().optional(),
  country: z.string().max(100).nullable().optional(),
  latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  resultType: z.string().max(50).nullable().optional(),
});

export type AddressFormData = z.infer<typeof AddressSchema>;
```

### 4.2 EstablishmentSchema — Refactorizado

```typescript
// QUITAR: address (string), latitude, longitude
// AGREGAR: address: AddressSchema.optional()

export const EstablishmentSchema = z.object({
  name: z.string().min(2, "Nombre del establecimiento requerido").max(200),
  isHeadquarters: z.boolean().default(false),
  cadastralAccount: z.string().max(50).nullable().optional(),
  padronNumber: z.string().max(30).nullable().optional(),
  estateFincaNumber: z.string().max(30).nullable().optional(),
  phone: z.string().max(30).nullable().optional(),
  email: z
    .string()
    .trim()
    .max(150)
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: "Email invalido",
    })
    .nullable()
    .optional(),
  locationReference: z.string().max(255).nullable().optional(),
  address: AddressSchema.optional(),
  geofenceRadiusMeters: z.coerce.number().int().min(10).max(5000).nullable().optional(),
});
```

### 4.3 ClientSchema — Domicilio fiscal refactorizado

```typescript
// QUITAR: fiscalDepartment, fiscalDistrict, fiscalLocality, fiscalNeighborhood, fiscalAddress (string)
// AGREGAR: fiscalAddress: AddressSchema.optional()

export const ClientSchema = z
  .object({
    clientType: z.nativeEnum(ClientType),
    ruc: z.string().min(1).max(20).refine(/* ... */),
    businessName: z.string().max(200).optional().nullable(),
    fantasyName: z.string().max(200).nullable().optional(),
    taxCondition: z.nativeEnum(TaxCondition).default(TaxCondition.IVA_10),
    businessForm: z.nativeEnum(BusinessForm).nullable().optional(),
    firstName: z.string().max(100).nullable().optional(),
    lastName: z.string().max(100).nullable().optional(),
    birthDate: z.string().nullable().optional(),
    emailPrimary: z.string().trim().max(150).refine(/* ... */).nullable().optional(),
    emailSecondary: z.string().trim().max(150).refine(/* ... */).nullable().optional(),
    phone: z.string().max(30).nullable().optional(),
    fiscalAddress: AddressSchema.optional(), // NUEVO
  })
  .superRefine(/* ... mismas validaciones PERSONA_FISICA/JURIDICA ... */);
```

---

## 5. Enriquecimiento del onSelect

### 5.1 EstablishmentForm.tsx

```typescript
// ANTES: Solo lat/lon separados
onSelect={(place: PlaceResponseDto) => {
  form.setValue("latitude", place.lat, { shouldDirty: true });
  form.setValue("longitude", place.lon, { shouldDirty: true });
}}

// DESPUES: Objeto address completo
onSelect={(place: PlaceResponseDto) => {
  form.setValue(
    "address",
    {
      displayName: place.displayName,
      addressLine1: place.addressLine1,
      addressLine2: place.addressLine2,
      street: place.street,
      housenumber: place.housenumber,
      district: place.district,
      city: place.city,
      state: place.state,
      postcode: place.postcode,
      country: place.country,
      latitude: place.lat,
      longitude: place.lon,
      resultType: place.resultType,
    },
    { shouldDirty: true },
  );
  toast.info("Direccion y coordenadas actualizadas desde el mapa.");
}}
```

### 5.2 ClientForm.tsx — Pestana Domicilio

```typescript
// Reemplaza los 5 FormFields de fiscalXxx por PlacesAutocomplete con:
onSelect={(place: PlaceResponseDto) => {
  form.setValue(
    "fiscalAddress",
    {
      displayName: place.displayName,
      addressLine1: place.addressLine1,
      addressLine2: place.addressLine2,
      street: place.street,
      housenumber: place.housenumber,
      district: place.district,
      city: place.city,
      state: place.state,
      postcode: place.postcode,
      country: place.country,
      latitude: place.lat,
      longitude: place.lon,
      resultType: place.resultType,
    },
    { shouldDirty: true },
  );
}}
```

---

## 6. Impacto en Server Actions

### 6.1 Establecimientos

```typescript
// ANTES:
{ name: "Planta Central", address: "Av. Mcal. Lopez 1234", latitude: -25.2867, longitude: -57.6470 }

// DESPUES:
{
  name: "Planta Central",
  address: {
    displayName: "Avenida Mariscal Lopez 1234, Asuncion, Paraguay",
    addressLine1: "Avenida Mariscal Lopez 1234",
    city: "Asuncion",
    state: "Asuncion",
    latitude: -25.2867,
    longitude: -57.6470,
    resultType: "street",
  },
  geofenceRadiusMeters: 50,
}
```

### 6.2 Clientes

```typescript
// ANTES:
{ fiscalDepartment: "Central", fiscalLocality: "Villa Elisa", fiscalAddress: "Calle Rio Negro 123" }

// DESPUES:
{
  fiscalAddress: {
    city: "Villa Elisa",
    state: "Central",
    district: "Recoleta",
    addressLine1: "Calle Rio Negro 123",
    displayName: "Calle Rio Negro 123, Recoleta, Villa Elisa, Central, Paraguay",
    latitude: -25.381234,
    longitude: -57.581234,
  },
}
```

---

## 7. Archivos Afectados

```text
src/
├── @core/types/
│   ├── places.types.ts              [MODIFY] PlaceResponseDto + AddressDto nuevos
│   └── clients.types.ts             [MODIFY] Client.fiscalAddress + Establishment.address
├── app/(admin)/clientes/
│   ├── _types/index.ts              [MODIFY] AddressSchema + refactor schemas Zod
│   ├── _hooks/use-client-form.ts    [MODIFY] defaultValues fiscalAddress anidado
│   ├── _actions/
│   │   ├── create-client.ts         [MODIFY] payload fiscalAddress anidado
│   │   ├── update-client.ts         [MODIFY] payload fiscalAddress anidado
│   │   ├── create-establishment.ts  [MODIFY] payload address anidado
│   │   └── update-establishment.ts  [MODIFY] payload address anidado
│   └── _components/
│       ├── ClientForm.tsx           [MODIFY] tab domicilio → PlacesAutocomplete enriquecido
│       └── EstablishmentForm.tsx    [MODIFY] address:AddressDto + OsmMap coords anidadas
└── app/(admin)/personal/_components/
    └── StaffForm.tsx                [REVIEW] verificar address de StaffMember
```

---

## 8. Plan de Implementacion Atomico

### Tarea 1: Tipos @core (Contratos)

- [ ] `src/@core/types/places.types.ts`: Agregar `AddressDto` + actualizar `PlaceResponseDto` (7 campos + `type` → `resultType`).
- [ ] `src/@core/types/clients.types.ts`: Refactorizar `Client` y `Establishment`.

### Tarea 2: Zod Schemas

- [ ] Agregar `AddressSchema` + `AddressFormData` en `_types/index.ts`.
- [ ] Refactorizar `EstablishmentSchema`.
- [ ] Refactorizar `ClientSchema`.

### Tarea 3: use-client-form.ts — Default Values

- [ ] Cambiar `defaultValues` de los 5 campos `fiscalXxx: ""` a `fiscalAddress: {}`.
- [ ] Actualizar llamada programatica a `createEstablishment` con `address: AddressDto`.

### Tarea 4: ClientForm.tsx — Pestana Domicilio

- [ ] Reemplazar 5 `FormField` legacy por `PlacesAutocomplete` con `onSelect` enriquecido.
- [ ] Agregar campos de solo lectura para mostrar `city`, `state`, `district`, `addressLine1`.

### Tarea 5: EstablishmentForm.tsx

- [ ] Reemplazar `FormField name="address"` (string) por `PlacesAutocomplete` → `address: AddressDto`.
- [ ] Actualizar `OsmMap` para leer `form.watch("address.latitude")` / `form.watch("address.longitude")`.
- [ ] Actualizar `onLocationChange` para escribir en `address.latitude`/`address.longitude`.

### Tarea 6: Server Actions + StaffForm

- [ ] Verificar serializacion de objetos anidados en `create/update-establishment`.
- [ ] Verificar serializacion de objetos anidados en `create/update-client`.
- [ ] Revisar `StaffForm.tsx` para sincronizar `address` de `StaffMember`.

### Tarea 7: Verificacion de Calidad

- [ ] `npx prettier --check "src/**/*.ts" "src/**/*.tsx"`
- [ ] `npm run lint`
- [ ] `npm run build`

---

## 9. Verificacion Manual Post-Implementacion

1. **Crear cliente:** Buscar direccion en tab Domicilio → `fiscalAddress` se autocompleta completo.
2. **Crear sede:** Seleccionar lugar → mapa OSM centra en coords → `address` queda completo.
3. **Editar:** Formulario carga correctamente el objeto anidado desde el backend.
4. **TypeScript:** `npm run build` sin errores de tipo.

---

## 10. Preguntas Abiertas

> [!IMPORTANT]
> **Migracion de datos existentes:** Los registros ya en BD usan el nuevo esquema (RFC-020 implementado). Confirmar si hay registros con datos legacy que requieran script de migracion de datos.

> [!NOTE]
> **`StaffForm.tsx`** tambien usa `PlacesAutocomplete`. Incluir en Tarea 6 para consistencia con el campo `address` de `StaffMember`.

---

_Proximo paso: ejecutar `/develop-module` sobre este RFC para implementar las 7 tareas._
