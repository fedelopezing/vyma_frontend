# RFC-023: Asignación de Servicios a Establecimientos (Rediseño)

- **Estado:** IMPLEMENTED
- **Fecha:** 2026-09-11
- **Módulo Afectado:** `src/clients/` (Contracts) y `src/services/`
- **RFC Relacionado:** RFC-013 (Clientes y Establecimientos), RFC-021 (Contratos PDF)

---

## 1. Contexto y Motivación

Originalmente se planteaba crear una tabla intermedia genérica `service_establishment_assignments` para vincular servicios a establecimientos. Sin embargo, analizando los casos de uso reales de negocio, la asignación de servicios no ocurre en el vacío, sino en dos contextos muy específicos:

1. **Servicios de Contratos Mensuales (Recurrentes)**:
   Al vender un plan corporativo a una empresa, esta contrata el servicio para una o varias de sus sedes (establecimientos). En el **contrato** se estipula el monto mensual y el servicio (plan, ej. biolimpieza) que se contrató. Por lo tanto, el servicio debe ser una llave foránea en el Contrato, heredando el precio base del servicio pero permitiendo que sea modificable para ese contrato específico.

2. **Servicios Únicos (Agendamiento)**:
   Cuando un cliente quiere contratar un servicio puntual (ej. limpieza en altura), no se firma un contrato mensual recurrente. Se trata de un servicio único que se gestiona mediante un **agendamiento** (turno / orden de trabajo).

**Conclusión**: No se requiere una tabla intermedia `service_establishment_assignments`. La relación entre Servicios y Establecimientos se gestionará a través de **Contratos** (para lo recurrente) y futuros **Agendamientos** (para lo puntual).

---

## 2. Decisiones Arquitectónicas

1. **Integración con Contratos (`Contract`)**:
   Se añadirá una llave foránea `serviceId` a la entidad `Contract`. De esta forma, cada contrato firmado para un establecimiento estará vinculado al servicio recurrente que se prestará.

2. **Precios Personalizados**:
   El `Service` tiene un `price` base. Al crear un `Contract` (que ya tiene un `monthlyAmount`), si el usuario o sistema no especifica un monto, se sugerirá el precio base del servicio. No obstante, el `monthlyAmount` en el contrato será la fuente de verdad y totalmente modificable.

3. **Preparación para Agendamientos**:
   Este RFC establece que los servicios únicos no llevarán contrato recurrente, sino que el futuro módulo de `Scheduling` (Agendamientos) relacionará directamente un `serviceId` con un `establishmentId` para una fecha y hora específicas.

4. **Fix multi-tenant en `Service`**:
   El constraint `UNIQUE(name)` actual en `Service` es incorrecto — aplica globalmente a toda la tabla. Se corregirá a `UNIQUE(companyId, name)` para permitir que distintos tenants tengan servicios con el mismo nombre.

---

## 3. Esquema de Base de Datos

### Tabla: `contracts` (Modificación)

Se añadirá la referencia al servicio contratado.

```sql
ALTER TABLE "contracts"
  ADD COLUMN "serviceId" BIGINT NULL;

ALTER TABLE "contracts"
  ADD CONSTRAINT "FK_contract_service" FOREIGN KEY ("serviceId") REFERENCES "services"("id") ON DELETE RESTRICT;
```

_(Nota: Se usa `ON DELETE RESTRICT` para evitar borrar un servicio si existen contratos activos vinculados a él)._

---

## 4. API Endpoints y DTOs

Los endpoints de contratos ya existen y se modificarán para aceptar el `serviceId`.

| Method  | Path                                              | Auth | Guard                   | Payload                             |
| :------ | :------------------------------------------------ | :--- | :---------------------- | :---------------------------------- |
| `POST`  | `/clients/:cId/establishments/:eId/contracts`     | JWT  | `@AuthPermissions(...)` | `CreateContractDto` (+ `serviceId`) |
| `PATCH` | `/clients/:cId/establishments/:eId/contracts/:id` | JWT  | `@AuthPermissions(...)` | `UpdateContractDto` (+ `serviceId`) |

### DTO Modificaciones

**`CreateContractDto`**:

```typescript
export class CreateContractDto {
  // ... campos existentes

  @ApiProperty({ example: 1, description: "ID del servicio (plan) contratado" })
  @IsOptional()
  @IsInt()
  @IsPositive()
  serviceId?: number;

  // monthlyAmount se mantiene como el monto final acordado
}
```

---

## 5. Reglas de Negocio

| ID    | Regla                                                                                                                           | HTTP Code                  |
| :---- | :------------------------------------------------------------------------------------------------------------------------------ | :------------------------- |
| RN-01 | Si se envía `serviceId` al crear/editar contrato, el servicio debe existir y pertenecer al mismo `companyId` del tenant activo. | `404 Not Found`            |
| RN-02 | El servicio a vincular en el contrato debe estar activo (`isActive = true`).                                                    | `422 Unprocessable Entity` |
| RN-03 | No se puede eliminar un `Service` si está vinculado a un `Contract` existente (Constraint de BD).                               | `409 Conflict`             |

---

## 6. Estructura de Archivos (Modificados)

```
src/services/entities/
├── [MODIFY] service.entity.ts
│     1. Corregir UNIQUE: de unique:true en `name` → @Index({unique:true}) compuesto (companyId + name)
│     2. Agregar @OneToMany(() => Contract, c => c.service)

src/clients/entities/
├── [MODIFY] contract.entity.ts
│     1. Agregar @ManyToOne(() => Service, s => s.contracts)
│     2. Agregar columna serviceId

src/clients/dto/contract/
├── [MODIFY] create-contract.dto.ts       — Agregar serviceId
├── [MODIFY] update-contract.dto.ts       — Hereda de CreateContractDto
├── [MODIFY] contract-response.dto.ts     — Exponer serviceId y opcionalmente objeto Service

src/clients/
├── [MODIFY] clients.service.ts           — Validar serviceId (pertenencia y estado activo) al crear o actualizar contratos
```

---

## 7. Plan de Implementación Atómico

### Tarea 1 — Correcciones en `Service` Entity y Migración de Fix

- [x] `src/services/entities/service.entity.ts`:
  - [x] Eliminar `unique: true` del `@Column` de `name`
  - [x] Agregar `@Index(['companyId', 'name'], { unique: true })` a nivel de clase
  - [x] Agregar relación inversa `@OneToMany` hacia `Contract`
- [x] Generar migración correctiva: `src/database/migrations/1789153841270-AddServiceIdToContractsAndFixServiceUniqueness.ts`

### Tarea 2 — Modificación de Entidad `Contract` y Migración

- [x] `src/clients/entities/contract.entity.ts`:
  - [x] Agregar columna `serviceId` y la relación `@ManyToOne(() => Service)`
- [x] Generar migración TypeORM: `AddServiceIdToContractsAndFixServiceUniqueness`
- [x] Auditar SQL generado para asegurar constraint correcta.

### Tarea 3 — Actualización de DTOs

- [x] `src/clients/dto/contract/create-contract.dto.ts`: Agregar `serviceId` opcional y `monthlyAmount` opcional cuando hay `serviceId`.
- [x] `src/clients/dto/contract/contract-response.dto.ts`: Exponer `serviceId`.

### Tarea 4 — Lógica de Negocio en `ClientsService`

- [x] Modificar `createContract` y `updateContract` en `src/clients/clients.service.ts`:
  - [x] Si viene `serviceId`, validar que el servicio existe usando `ServicesService`.
  - [x] Validar que el servicio pertenezca a la misma `companyId`.
  - [x] Validar que el servicio esté activo (`ServiceInactiveException`).
  - [x] Autocompletar `monthlyAmount` a partir del precio del servicio si no se especifica.

### Tarea 5 — Pruebas

- [x] Actualizar tests unitarios en `src/clients/clients.service.spec.ts` para cubrir la nueva validación de `serviceId` al crear contratos.
- [x] Ejecutar tests de clientes: `cmd /c npm test -- --testPathPattern=clients` (94 tests pasando).

---

## 8. Próximos Pasos

1. **Aprobar este RFC** → ejecutar `/implement-feature` para aplicar los cambios a Contracts y Services.
2. **Migración BD** → ejecutar comando para generar y auditar SQL.
3. **Agendamiento** → Crear el RFC para el módulo de agendamiento (`Scheduling`), que manejará los servicios únicos por turno (relacionando `staffMemberId`, `serviceId`, `establishmentId`, y fecha).
