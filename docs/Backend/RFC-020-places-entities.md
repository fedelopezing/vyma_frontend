# RFC-020 — Estandarización de Direcciones Embebidas (Geoapify)

- **Estado:** Propuesto
- **Autor:** Principal Software Architect
- **Fecha:** 2026-09-08
- **Módulos Afectados:** `Places`, `Clients`, `Staff`, `Profiles`, `Members`
- **Relacionado con:** [RFC-019 — Places Geoapify](file:///c:/Users/fedel/NestJs/vyma_backend/docs/RFCs/RFC-019-places-geoapify.md)

---

## 1. Resumen Ejecutivo

### 1.1 Contexto y Motivación

Tras la adopción de Geoapify como proveedor de geocodificación (RFC-019), el sistema ahora expone un esquema de dirección rico y desglosado (`addressLine1`, `city`, `state`, `lat`, `lon`, etc.).
Actualmente, las entidades de negocio (`Client`, `StaffMember`, `Establishment`, `Profile` y `Member`) almacenan direcciones de forma plana e inconsistente (por ejemplo, `Client` utiliza `fiscalDepartment` y `fiscalLocality`, mientras que `Member` solo tiene `address`, `city` y `country`).

### 1.2 Objetivos del Cambio

1. **Estandarización Absoluta:** Unificar el modelo de direcciones en toda la plataforma utilizando exactamente los campos provistos por el autocompletado de Geoapify.
2. **Principio DRY (Don't Repeat Yourself):** Utilizar una **Entidad Embebida de TypeORM** (`@Column(() => Address)`) para inyectar este bloque de datos de manera limpia en cualquier entidad que lo requiera.
3. **Geolocalización Universal:** Expandir el soporte de coordenadas geográficas (`latitude`, `longitude`) a todas las entidades relevantes de la plataforma, haciéndolo 100% opcional (nullable).
4. **Reinicio de Migraciones:** Dado que el entorno actual lo permite, se opta por purgar las migraciones históricas y generar un esquema limpio sin sentencias `ALTER TABLE`, garantizando una base de datos prístina.

---

## 2. Arquitectura de la Solución

### 2.1 Entidad Embebida (`Address`)

Se creará una clase embebida compartida que contendrá las definiciones de columna TypeORM. Al usar `@Column(() => Address)`, TypeORM creará las columnas en la tabla padre (ej. `client_city`, `client_lat`, etc. o directamente los nombres definidos con el prefijo predeterminado o vacío). Para mantener los nombres de columna limpios en DB, configuraremos el prefijo del embebido.

Ubicación sugerida: `src/places/entities/address.embedded.ts`

### 2.2 Entidades Afectadas

Se modificarán las siguientes entidades para reemplazar sus campos de dirección nativos por la entidad embebida:

- `Client` (`src/clients/entities/client.entity.ts`)
- `Establishment` (`src/clients/entities/establishment.entity.ts`)
- `StaffMember` (`src/staff/entities/staff-member.entity.ts`)
- `Profile` (`src/profiles/entities/profile.entity.ts`) — _Adicionalmente se estandariza su PK a UUID y sus timestamps a `timestamptz` (cumpliendo con la CONSTITUTION.md y DBA Checklist)_
- `Member` (`src/members/entities/member.entity.ts`)

---

## 3. Esquema de Base de Datos y Entidad Embebida

### 3.1 Definición de la Entidad Embebida

```typescript
// src/places/entities/address.embedded.ts
import { Column } from "typeorm";

export class AddressEmbedded {
  @Column({ type: "varchar", length: 255, nullable: true })
  displayName: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  addressLine1: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  addressLine2: string | null;

  @Column({ type: "varchar", length: 150, nullable: true })
  street: string | null;

  @Column({ type: "varchar", length: 20, nullable: true })
  housenumber: string | null;

  @Column({ type: "varchar", length: 100, nullable: true })
  district: string | null; // Barrio

  @Column({ type: "varchar", length: 100, nullable: true })
  city: string | null;

  @Column({ type: "varchar", length: 100, nullable: true })
  state: string | null; // Departamento

  @Column({ type: "varchar", length: 20, nullable: true })
  postcode: string | null;

  @Column({ type: "varchar", length: 100, nullable: true })
  country: string | null;

  @Column({ type: "decimal", precision: 10, scale: 7, nullable: true })
  latitude: number | null;

  @Column({ type: "decimal", precision: 10, scale: 7, nullable: true })
  longitude: number | null;

  @Column({ type: "varchar", length: 50, nullable: true })
  resultType: string | null; // e.g. 'street', 'city', 'amenity'
}
```

### 3.2 Implementación en Entidad Padre (Ejemplo: Client)

En la entidad `Client`, se eliminarán campos antiguos y se agregará:

```typescript
import { Column } from 'typeorm';
import { AddressEmbedded } from '../../places/entities/address.embedded';

// Dentro de la entidad
@Column(() => AddressEmbedded, { prefix: 'address' })
address: AddressEmbedded;
```

> El uso de `{ prefix: 'address' }` asegurará que las columnas en DB se nombren como `address_city`, `address_latitude`, etc., evitando colisiones.

---

## 4. DTOs y Validaciones

Se debe crear un DTO equivalente para la carga útil (Payload) de forma que se puedan anidar los datos en las peticiones de creación/actualización o exportar los datos planos, dependiendo de la decisión en el DTO respectivo.

Para no romper radicalmente los contratos, en los DTOs de `CreateClientDto`, `CreateStaffMemberDto`, etc., la propiedad `address` validará contra un `AddressDto`.

```typescript
// src/places/dto/address.dto.ts
import { IsOptional, IsString, IsNumber } from "class-validator";

export class AddressDto {
  @IsOptional() @IsString() displayName?: string;
  @IsOptional() @IsString() addressLine1?: string;
  // ... resto de campos opcionales ...
  @IsOptional() @IsNumber() latitude?: number;
  @IsOptional() @IsNumber() longitude?: number;
}
```

Luego en los DTOs que lo requieran:

```typescript
import { Type } from 'class-transformer';
import { ValidateNested, IsOptional } from 'class-validator';

@IsOptional()
@ValidateNested()
@Type(() => AddressDto)
address?: AddressDto;
```

---

## 5. Plan de Implementación Atómico

### Tarea 1: Creación de Artefactos Base

- [x] Crear clase `src/places/entities/address.embedded.ts`.
- [x] Crear `src/places/dto/address.dto.ts` y exportarlo en el barrel `index.ts`.

### Tarea 2: Refactor de la Entidad Client

- [x] Eliminar campos `fiscalDepartment`, `fiscalDistrict`, `fiscalLocality`, `fiscalNeighborhood`, `fiscalAddress`.
- [x] Inyectar `@Column(() => AddressEmbedded, { prefix: 'fiscal_address' }) fiscalAddress: AddressEmbedded;`.
- [x] Actualizar DTOs relacionados a Client (`create-client.dto.ts`, `client-response.dto.ts`).

### Tarea 3: Refactor de la Entidad Establishment

- [x] Eliminar campos `address`, `latitude`, `longitude`.
- [x] Inyectar `@Column(() => AddressEmbedded, { prefix: 'address' }) address: AddressEmbedded;`.
- [x] Actualizar DTOs relacionados a Establishment (`create-establishment.dto.ts`, `establishment-response.dto.ts`).

### Tarea 4: Refactor de la Entidad StaffMember

- [x] Eliminar campo `address`.
- [x] Inyectar `@Column(() => AddressEmbedded, { prefix: 'address' }) address: AddressEmbedded;`.
- [x] Actualizar DTOs y mapeos relacionados a StaffMember (`create-staff-member.dto.ts`, `staff-member-response.dto.ts`, `staff.repository.ts`).

### Tarea 5: Refactor de la Entidad Profile

- [x] Eliminar campos `address`, `city`.
- [x] Inyectar `@Column(() => AddressEmbedded, { prefix: 'address' }) address: AddressEmbedded;`.
- [x] Migrar PK de `Profile` a UUID (`@PrimaryGeneratedColumn('uuid') id: string;`).
- [x] Migrar timestamps de `Profile` a `timestamptz`.
- [x] Actualizar `ProfilesRepository`, `ProfilesService`, `ProfilesController` (ParseUUIDPipe) y tests unitarios.
- [x] Actualizar columna FK `profileId` en `CreateSchedulesTable` a tipo `uuid`.

### Tarea 6: Refactor de la Entidad Member

- [x] Eliminar campos `address`, `city`, `country`.
- [x] Inyectar `@Column(() => AddressEmbedded, { prefix: 'address' }) address: AddressEmbedded;`.
- [x] Actualizar mapeos DTOs (`member-response.dto.ts`, `members.repository.ts`, `seed.repository.ts`) y fixtures de tests.

### Tarea 7: Modificación de Migraciones Iniciales (Sin ALTER TABLE)

- [x] `1750000000009-CreateProfilesTable.ts`: Definición nativa con `uuid`, `timestamptz` y las 13 columnas de `AddressEmbedded`.
- [x] `1750000000014-CreateSchedulesTable.ts`: Columna `profileId` nativa como `uuid`.
- [x] `1750000000013-CreateMembersTable.ts`: Reemplazar `address`, `city`, `country` por las 13 columnas de `AddressEmbedded`.
- [x] `1785531826159-CreateStaffMembersTable.ts`: Reemplazar `address` por las 13 columnas de `AddressEmbedded`.
- [x] `1785788594828-CreateClientsModule.ts`: Columnas de `AddressEmbedded` en `clients` (prefix `fiscalAddress`) y `establishments` (prefix `address`).

### Tarea 8: Pruebas Unitarias e Integridad

- [x] Corregir tests rotos por el cambio de esquemas y tipos de datos.
- [x] Compilación limpia (`npm run build`).
- [x] Ejecutar linting (`npm run lint`).
- [x] Validar suites de tests (`npm run test`).
