# RFC-028: Módulo de Configuración Patronal y Parámetros del Tenant (`tenant-config`)

> **Estado:** Draft  
> **Autor:** Principal Software Architect  
> **PRD de Origen:** [`docs/PRDs/PRD-tenant-config.md`](../PRDs/PRD-tenant-config.md)  
> **Fecha:** 2026-09-24  
> **Módulos Afectados:** `src/payroll/` (migración), `src/taxpayers/` (reutilización de utils), `src/companies/`, `src/app.module.ts`

---

## Tabla de Contenidos

1. [Contexto y Motivación](#1-contexto-y-motivación)
2. [Decisiones de Diseño (ADR)](#2-decisiones-de-diseño-adr)
3. [Estructura de Archivos](#3-estructura-de-archivos)
4. [Entidades y Esquema de Base de Datos](#4-entidades-y-esquema-de-base-de-datos)
5. [API Endpoints](#5-api-endpoints)
6. [DTOs](#6-dtos)
7. [Lógica de Negocio — Servicios](#7-lógica-de-negocio--servicios)
8. [Excepciones](#8-excepciones)
9. [Eventos de Dominio](#9-eventos-de-dominio)
10. [Integración con PayrollModule](#10-integración-con-payrollmodule)
11. [Migración de Base de Datos](#11-migración-de-base-de-datos)
12. [Plan de Implementación Atómico](#12-plan-de-implementación-atómico)

---

## 1. Contexto y Motivación

El Motor de Nómina (RFC-027) actualmente tiene valores de SMLV y tasas IPS **hardcodeados** en el servicio de cálculo. Este módulo introduce el **Cerebro Legal y Fiscal del Tenant**: centraliza identidad jurídica, registros patronales y parámetros macro-económicos laborales bajo normativa paraguaya (SUACE, SET/DNIT, IPS, MTESS).

### Problema actual a resolver

| Síntoma | Causa raíz |
|:---|:---|
| Motor de nómina usa constantes hardcodeadas para SMLV e IPS | No existe tabla de parámetros versionados |
| `RegistroPatronal` en `src/payroll/` tiene un solo campo `nroPatronal` | No discrimina entre IPS y MTESS, sin categoría de riesgo |
| `EmpresaConfigPayroll` duplica datos de identidad legal que pertenecen al dominio fiscal | Entidad en módulo incorrecto, sin validación de RUC/DV |
| No existe registro de firmantes ni documentos con vencimiento | Riesgo de incumplimiento legal para el tenant |

---

## 2. Decisiones de Diseño (ADR)

### ADR-1: Migración Destructiva de Tablas Legacy

**Decisión:** Las tablas `empresa_config_payroll` y `registro_patronal` se eliminan y se crean desde cero con el nuevo esquema en `tenant_config_*`.

**Justificativa:** Entorno dev/staging sin datos de producción reales. La complejidad de una migración conservadora (ALTER + backfill) supera el beneficio en este contexto.

**Consecuencia:** El módulo `payroll` debe actualizarse para importar repositorios desde `TenantConfigModule` en lugar de sus propias entidades.

---

### ADR-2: Reutilización de `calculateParaguayDv` desde `src/taxpayers/utils/`

**Decisión:** El helper `py-modulo11.util.ts` en `src/taxpayers/utils/` se importa directamente como función pura en `TenantConfigService`. No se instancia un service extra ni se crea una copia.

**Alternativa descartada:** Duplicar la función en `src/tenant-config/helpers/`. Viola DRY y genera riesgo de divergencia en el algoritmo DNIT.

**Consecuencia:** Import estático: `import { calculateParaguayDv, normalizeDocumentInput } from '../../taxpayers/utils/py-modulo11.util';`. Sin dependencia de módulo en el grafo de DI.

---

### ADR-3: Effective Dating — Inmutabilidad por Inserción

**Decisión:** `PayrollParameter` nunca se actualiza (no existe endpoint `PUT/PATCH` para montos). Cada cambio de SMLV genera un nuevo row. El Motor de Nómina siempre consulta el registro con `effectiveDate <= fechaInicioPeriodo ORDER BY effectiveDate DESC LIMIT 1`.

**Justificativa:** Garantiza trazabilidad para retroactivos y auditoría fiscal. El PRD lo establece como regla crítica.

---

### ADR-4: ModuleAccessGuard en todos los endpoints

**Decisión:** Todos los endpoints de `tenant-config` requieren `ModuleAccessGuard('payroll')` además de `JwtAuthGuard + TenantGuard + RolesGuard(MANAGER)`.

**Justificativa:** `tenant-config` es un prerequisito funcional del módulo de nómina; no tiene sentido acceder a él si el módulo `payroll` no está activo en el tenant.

---

### ADR-5: `isVigente` como campo calculado — No persistido

**Decisión:** Para `LegalRepresentative`, el campo `isVigente` se calcula en el service layer comparando `fechaFinPoder` con `new Date()` al momento de la consulta. No se persiste en BD.

**Justificativa:** Evita jobs de sincronización y race conditions. La lógica es determinista y de costo O(1).

---

### ADR-6: Soft-delete universal en todas las entidades

**Decisión:** Todas las entidades del módulo (`TenantLegalProfile`, `LegalRepresentative`, `RegistroPatronal`, `PayrollParameter`, `LegalDocument`) usan `@DeleteDateColumn()` de TypeORM.

**Justificativa:** Consistencia con el patrón del proyecto. Para `PayrollParameter`, el PRD ya especifica que no hay eliminación física.

---

## 3. Estructura de Archivos

```
src/tenant-config/
├── tenant-config.module.ts
├── tenant-config.controller.ts          + .spec.ts
├── tenant-config.service.ts             + .spec.ts
├── constants/
│   └── tenant-config.enums.ts
├── decorators/
│   └── tenant-config-swagger.decorators.ts
├── dto/
│   ├── legal-profile/
│   │   ├── create-legal-profile.dto.ts
│   │   ├── update-legal-profile.dto.ts
│   │   └── legal-profile-response.dto.ts
│   ├── legal-representative/
│   │   ├── create-legal-representative.dto.ts
│   │   ├── update-legal-representative.dto.ts
│   │   └── legal-representative-response.dto.ts
│   ├── registro-patronal/
│   │   ├── create-registro-patronal.dto.ts
│   │   ├── update-registro-patronal.dto.ts
│   │   └── registro-patronal-response.dto.ts
│   ├── payroll-parameter/
│   │   ├── create-payroll-parameter.dto.ts
│   │   ├── query-payroll-parameter.dto.ts
│   │   └── payroll-parameter-response.dto.ts
│   ├── legal-document/
│   │   ├── create-legal-document.dto.ts
│   │   ├── update-legal-document.dto.ts
│   │   └── legal-document-response.dto.ts
│   └── index.ts
├── entities/
│   ├── tenant-legal-profile.entity.ts
│   ├── legal-representative.entity.ts
│   ├── registro-patronal.entity.ts
│   ├── payroll-parameter.entity.ts
│   └── legal-document.entity.ts
├── exceptions/
│   ├── legal-profile-already-exists.exception.ts
│   ├── legal-profile-not-found.exception.ts
│   ├── legal-representative-not-found.exception.ts
│   ├── registro-patronal-not-found.exception.ts
│   ├── payroll-parameter-not-found.exception.ts
│   ├── legal-document-not-found.exception.ts
│   ├── invalid-ruc-dv.exception.ts
│   └── document-expiry-locked.exception.ts
├── interfaces/
│   └── i-tenant-config-repository.interface.ts
└── repositories/
    ├── tenant-legal-profile.repository.ts
    ├── legal-representative.repository.ts
    ├── registro-patronal.repository.ts
    ├── payroll-parameter.repository.ts
    └── legal-document.repository.ts
```

---

## 4. Entidades y Esquema de Base de Datos

> [!IMPORTANT]
> **Convención Lingüística Estricta:** Todas las tablas y columnas están en **inglés** (`snake_case` en base de datos, `camelCase` en propiedades TypeScript). Únicamente las descripciones, comentarios y reglas de negocio van en español.

### 4.1 `TenantLegalProfile` → Tabla: `tenant_legal_profiles`

```typescript
@Entity('tenant_legal_profiles')
@Index(['companyId'], { unique: true })
export class TenantLegalProfile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'bigint', unique: true })
  companyId: number;

  @OneToOne(() => Company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'company_type', type: 'enum', enum: TipoEmpresa })
  companyType: TipoEmpresa;               // FISICA | JURIDICA

  @Column({ name: 'legal_name', type: 'varchar', length: 200 })
  legalName: string;

  @Column({ name: 'trade_name', type: 'varchar', length: 200, nullable: true })
  tradeName: string | null;

  @Column({ name: 'tax_id', type: 'varchar', length: 20 })
  taxId: string;                          // RUC con DV validado formato "80012345-6"

  @Column({ name: 'country', type: 'varchar', length: 3, default: 'PY' })
  country: string;                        // ISO 3166-1 alpha-2

  @Column({ name: 'cadastral_account', type: 'varchar', length: 50, nullable: true })
  cadastralAccount: string | null;

  @Column({ name: 'property_number', type: 'varchar', length: 50, nullable: true })
  propertyNumber: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;
}
```

**Índices:** `UNIQUE (company_id)` — garantiza relación 1-a-1 con Company.

---

### 4.2 `LegalRepresentative` → Tabla: `legal_representatives`

```typescript
@Entity('legal_representatives')
@Index(['companyId'])
export class LegalRepresentative {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'bigint' })
  companyId: number;

  @ManyToOne(() => Company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'person_type', type: 'enum', enum: TipoPersona })
  personType: TipoPersona;               // FISICA | JURIDICA

  @Column({ name: 'document_type', type: 'enum', enum: TipoDocumentoIdentidad })
  documentType: TipoDocumentoIdentidad;  // CI | PASAPORTE

  @Column({ name: 'document_number', type: 'varchar', length: 50 })
  documentNumber: string;

  @Column({ name: 'first_names', type: 'varchar', length: 100 })
  firstNames: string;

  @Column({ name: 'last_names', type: 'varchar', length: 100 })
  lastNames: string;

  @Column({ name: 'nationality', type: 'varchar', length: 3, nullable: true })
  nationality: string | null;            // ISO 3166-1 alpha-2

  @Column({ name: 'gender', type: 'enum', enum: Genero, nullable: true })
  gender: Genero | null;

  @Column({ name: 'marital_status', type: 'enum', enum: EstadoCivil, nullable: true })
  maritalStatus: EstadoCivil | null;

  @Column({ name: 'profession', type: 'varchar', length: 100, nullable: true })
  profession: string | null;

  @Column({ name: 'email', type: 'varchar', length: 200, nullable: true })
  email: string | null;

  @Column({ name: 'phone', type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @Column({ name: 'power_start_date', type: 'date' })
  powerStartDate: Date;

  @Column({ name: 'power_end_date', type: 'date', nullable: true })
  powerEndDate: Date | null;             // null = vigencia indefinida

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;
}
```

> `isVigente: boolean` es un **campo calculado** en el DTO de respuesta — no persiste en BD.

---

### 4.3 `EmployerRegistration` → Tabla: `employer_registrations` *(reemplaza la tabla legacy `registro_patronal` del módulo payroll)*

```typescript
@Entity('employer_registrations')
@Index(['companyId'], { unique: true })
export class EmployerRegistration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'bigint', unique: true })
  companyId: number;

  @OneToOne(() => Company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'ips_employer_number', type: 'varchar', length: 50, nullable: true })
  ipsEmployerNumber: string | null;

  @Column({ name: 'mtess_reop_number', type: 'varchar', length: 50, nullable: true })
  mtessReopNumber: string | null;

  @Column({ name: 'risk_category', type: 'enum', enum: CategoriaRiesgoIPS, nullable: true })
  riskCategory: CategoriaRiesgoIPS | null; // MINIMO | BAJO | MEDIO | ALTO | MUY_ALTO

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;
}
```

---

### 4.4 `PayrollParameter` → Tabla: `payroll_parameters`

```typescript
@Entity('payroll_parameters')
@Index(['companyId', 'effectiveDate'])
@Index(['companyId', 'parameterType'])
export class PayrollParameter {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'bigint' })
  companyId: number;

  @ManyToOne(() => Company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'parameter_type', type: 'enum', enum: TipoParametroNomina })
  parameterType: TipoParametroNomina;
  // SMLV | TASA_IPS_OBRERO | TASA_IPS_PATRONAL
  // LIMITE_HORAS_DIURNA | LIMITE_HORAS_NOCTURNA | LIMITE_HORAS_MIXTA

  @Column({ name: 'value', type: 'numeric', precision: 18, scale: 4 })
  value: number;

  @Column({ name: 'value_type', type: 'enum', enum: TipoValorParametro, default: TipoValorParametro.CURRENCY })
  valueType: TipoValorParametro;
  // CURRENCY | PERCENTAGE | HOURS | DAYS (Default: CURRENCY)

  @Column({ name: 'currency', type: 'varchar', length: 10, default: 'PYG' })
  currency: string;

  @Column({ name: 'effective_date', type: 'date' })
  effectiveDate: Date;                   // Solo presente o futuro al crear

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string | null;            // Referencia al decreto/resolución

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  // NO UpdateDateColumn — los registros son inmutables (ADR-3)

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;
}
```

> **Regla crítica (ADR-3):** No existe `@UpdateDateColumn`. No hay endpoints `PUT/PATCH` para `PayrollParameter`.

**Índices:**
- `(company_id, effective_date)` — consulta del motor de nómina por fecha de vigencia.
- `(company_id, parameter_type)` — filtrado por tipo de parámetro.

---

### 4.5 `LegalDocument` → Tabla: `legal_documents`

```typescript
@Entity('legal_documents')
@Index(['companyId', 'documentType'])
export class LegalDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id', type: 'bigint' })
  companyId: number;

  @ManyToOne(() => Company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'document_type', type: 'enum', enum: TipoDocumentoLegal })
  documentType: TipoDocumentoLegal;
  // CEDULA_TRIBUTARIA | CONSTANCIA_SET | DECLARACION_RENTA_101

  @Column({ name: 'reference_number', type: 'varchar', length: 100, nullable: true })
  referenceNumber: string | null;

  @Column({ name: 'issue_date', type: 'date', nullable: true })
  issueDate: Date | null;

  @Column({ name: 'expiry_date', type: 'date' })
  expiryDate: Date;
  // CEDULA_TRIBUTARIA / CONSTANCIA_SET → locked a 9999-12-31
  // DECLARACION_RENTA_101 → auto-calculado: issueDate + 1 año

  @Column({ name: 'is_expiry_locked', type: 'boolean', default: false })
  isExpiryLocked: boolean;

  @Column({ name: 'notes', type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'file_url', type: 'varchar', length: 500, nullable: true })
  fileUrl: string | null;

  @Column({ name: 'file_public_id', type: 'varchar', length: 200, nullable: true })
  filePublicId: string | null;

  @Column({ name: 'file_name', type: 'varchar', length: 255, nullable: true })
  fileName: string | null;

  @Column({ name: 'file_size_bytes', type: 'int', nullable: true })
  fileSizeBytes: number | null;

  @Column({ name: 'mime_type', type: 'varchar', length: 50, nullable: true })
  mimeType: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;
}
```

---

## 5. API Endpoints

**Base path:** `/api/v1/tenant-config`  
**Guards globales (todos los endpoints):** `JwtAuthGuard` → `TenantGuard` → `ModuleAccessGuard('payroll')` → `RolesGuard(MANAGER)`

### 5.1 Legal Profile

| Method | Path | Body/Query | Response | Status |
|:---|:---|:---|:---|:---|
| `POST` | `/legal-profile` | `CreateLegalProfileDto` | `LegalProfileResponseDto` | `201` |
| `GET` | `/legal-profile` | — | `LegalProfileResponseDto` | `200` |
| `PUT` | `/legal-profile` | `UpdateLegalProfileDto` | `LegalProfileResponseDto` | `200` |

> Relación 1-a-1 — no se usa `:id` en la ruta; el `companyId` se extrae del request (seteado por TenantGuard).

### 5.2 Legal Representatives

| Method | Path | Body/Query | Response | Status |
|:---|:---|:---|:---|:---|
| `POST` | `/legal-representatives` | `CreateLegalRepresentativeDto` | `LegalRepresentativeResponseDto` | `201` |
| `GET` | `/legal-representatives` | — | `LegalRepresentativeResponseDto[]` | `200` |
| `GET` | `/legal-representatives/:id` | — | `LegalRepresentativeResponseDto` | `200` |
| `PUT` | `/legal-representatives/:id` | `UpdateLegalRepresentativeDto` | `LegalRepresentativeResponseDto` | `200` |
| `DELETE` | `/legal-representatives/:id` | — | `void` | `204` |

### 5.3 Registro Patronal

| Method | Path | Body/Query | Response | Status |
|:---|:---|:---|:---|:---|
| `POST` | `/registro-patronal` | `CreateRegistroPatronalDto` | `RegistroPatronalResponseDto` | `201` |
| `GET` | `/registro-patronal` | — | `RegistroPatronalResponseDto` | `200` |
| `PUT` | `/registro-patronal` | `UpdateRegistroPatronalDto` | `RegistroPatronalResponseDto` | `200` |

### 5.4 Payroll Parameters

| Method | Path | Body/Query | Response | Status |
|:---|:---|:---|:---|:---|
| `POST` | `/payroll-parameters` | `CreatePayrollParameterDto` | `PayrollParameterResponseDto` | `201` |
| `GET` | `/payroll-parameters` | `QueryPayrollParameterDto` | `PaginatedResponseDto<PayrollParameterResponseDto>` | `200` |
| `GET` | `/payroll-parameters/current` | `?parameterType=SMLV` | `PayrollParameterResponseDto` | `200` |
| `DELETE` | `/payroll-parameters/:id` | — | `void` | `204` (soft-delete) |

> **No existe** `PUT/PATCH` para `PayrollParameter` — inmutabilidad por diseño (ADR-3).

### 5.5 Legal Documents

| Method | Path | Body/Query | Response | Status |
|:---|:---|:---|:---|:---|
| `POST` | `/legal-documents` | `multipart/form-data`: `CreateLegalDocumentDto` + `file` | `LegalDocumentResponseDto` | `201` |
| `GET` | `/legal-documents` | — | `LegalDocumentResponseDto[]` | `200` |
| `GET` | `/legal-documents/:id` | — | `LegalDocumentResponseDto` | `200` |
| `PATCH` | `/legal-documents/:id` | `multipart/form-data`: `UpdateLegalDocumentDto` + `file` | `LegalDocumentResponseDto` | `200` |
| `DELETE` | `/legal-documents/:id` | — | `void` | `204` |

---

## 6. DTOs

### 6.1 `CreateLegalProfileDto`

```typescript
export class CreateLegalProfileDto {
  @IsEnum(TipoEmpresa)
  tipoEmpresa: TipoEmpresa;

  @IsString()
  @MaxLength(200)
  razonSocial: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  nombreFantasia?: string;

  @IsString()
  @Matches(/^\d{6,8}-\d$/, { message: 'RUC debe tener formato XXXXXXXX-D' })
  ruc: string;                   // Validación de DV se ejecuta en el service

  @IsOptional()
  @IsString()
  @Length(2, 3)
  pais?: string;                 // Default: 'PY'

  @IsOptional()
  @IsString()
  ctaCatastral?: string;

  @IsOptional()
  @IsString()
  nroFinca?: string;
}
```

### 6.2 `CreatePayrollParameterDto`

```typescript
export class CreatePayrollParameterDto {
  @IsEnum(TipoParametroNomina)
  parameterType: TipoParametroNomina;

  @IsNumber()
  @Min(0)
  valor: number;

  @IsOptional()
  @IsEnum(TipoValorParametro)
  valueType?: TipoValorParametro; // Default: TipoValorParametro.CURRENCY

  @IsOptional()
  @IsString()
  @Length(3, 3)
  moneda?: string;               // Default: 'PYG'

  @IsDateString()
  effectiveDate: string;         // No puede ser fecha pasada — validado en service

  @IsOptional()
  @IsString()
  descripcion?: string;
}
```

### 6.3 `QueryPayrollParameterDto`

```typescript
export class QueryPayrollParameterDto {
  @ApiPropertyOptional({
    enum: TipoParametroNomina,
    example: TipoParametroNomina.SMLV,
    description: 'Tipo de parámetro de nómina. Opcional (si se omite o viene vacío se listan todos)',
  })
  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @IsEnum(TipoParametroNomina)
  parameterType?: TipoParametroNomina;

  @ApiPropertyOptional({
    description: 'Filtrar parámetros con vigencia desde esta fecha (YYYY-MM-DD)',
    example: '2026-01-01',
  })
  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional({
    description: 'Filtrar parámetros con vigencia hasta esta fecha (YYYY-MM-DD)',
    example: '2026-12-31',
  })
  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @ApiPropertyOptional({ default: 1, minimum: 1, example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100, example: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}
```

### 6.4 `LegalRepresentativeResponseDto`

```typescript
export class LegalRepresentativeResponseDto {
  id: string;
  companyId: number;
  tipoPersona: TipoPersona;
  tipoDocumento: TipoDocumento;
  nroDocumento: string;
  nombres: string;
  apellidos: string;
  nacionalidad: string | null;
  genero: Genero | null;
  estadoCivil: EstadoCivil | null;
  profesion: string | null;
  email: string | null;
  telefono: string | null;
  fechaInicioPoder: string;
  fechaFinPoder: string | null;
  isVigente: boolean;            // Calculado: fechaFinPoder == null || fechaFinPoder >= today
  createdAt: string;
  updatedAt: string;
}
```

### 6.5 `UpdateLegalDocumentDto`

```typescript
export class UpdateLegalDocumentDto {
  @IsOptional()
  @IsString()
  nroReferencia?: string;

  @IsOptional()
  @IsDateString()
  fechaExpedicion?: string;

  // fechaVencimiento NO se expone: bloqueado en service para docs locked
  // Para DECLARACION_RENTA_101 se calcula automáticamente desde fechaExpedicion

  @IsOptional()
  @IsString()
  observaciones?: string;

  @ApiPropertyOptional({ description: 'Si es true, elimina el archivo PDF/Imagen adjunto existente' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  removeFile?: boolean;
}
```

> **Nota de Archivos:** Para `CreateLegalDocumentDto` y `UpdateLegalDocumentDto` se requiere `@ApiPropertyOptional({ type: 'string', format: 'binary' })` para el campo `file` que se procesa a nivel del Interceptor. El `LegalDocumentResponseDto` expondrá `fileUrl`, `fileName`, `fileSizeBytes` y `mimeType`.

---

## 7. Lógica de Negocio — Servicios

### 7.1 Validación de RUC/DV (Regla 1 del PRD)

```typescript
// Import directo de función pura — sin inyección de módulo (ADR-2)
import { normalizeDocumentInput } from '../../taxpayers/utils/py-modulo11.util';

private validateRuc(ruc: string): void {
  const { dv: expected } = normalizeDocumentInput(ruc);
  const received = ruc.split('-')[1];

  if (received !== expected) {
    throw new InvalidRucDvException(expected, received);
    // 400 Bad Request: "RUC dígito verificador inválido. Esperado: 7, recibido: 9"
  }
}
```

### 7.2 Locked Documents — Regla 2 del PRD

```typescript
// En TenantConfigService.updateLegalDocument()
if (dto.fechaVencimiento && document.isVencimientoLocked) {
  throw new DocumentExpiryLockedException();
  // 422 Unprocessable Entity
}
```

### 7.3 Form 101 — Vencimiento Automático (Regla 3 del PRD)

```typescript
// En createLegalDocument() y updateLegalDocument()
if (tipoDocumento === TipoDocumentoLegal.DECLARACION_RENTA_101 && dto.fechaExpedicion) {
  const expedicion = new Date(dto.fechaExpedicion);
  expedicion.setFullYear(expedicion.getFullYear() + 1);
  entity.fechaVencimiento = expedicion;
}

// Para CEDULA_TRIBUTARIA y CONSTANCIA_SET:
if ([TipoDocumentoLegal.CEDULA_TRIBUTARIA, TipoDocumentoLegal.CONSTANCIA_SET].includes(tipoDocumento)) {
  entity.fechaVencimiento = new Date('9999-12-31');
  entity.isVencimientoLocked = true;
}
```

### 7.4 Effective Dating — Validación de fecha no pasada (Regla 4 del PRD)

```typescript
// En createPayrollParameter()
const today = new Date();
today.setHours(0, 0, 0, 0);
const effectiveDate = new Date(dto.effectiveDate);

if (effectiveDate < today) {
  throw new BadRequestException('effectiveDate no puede ser una fecha pasada');
}
```

### 7.5 Consulta del Parámetro Vigente (para el Motor de Nómina)

```typescript
// En PayrollParameterRepository — método exportado
async findCurrent(
  companyId: number,
  parameterType: TipoParametroNomina,
  asOf?: Date,
): Promise<PayrollParameter | null> {
  const referenceDate = asOf ?? new Date();
  return this.repo
    .createQueryBuilder('param')
    .where('param.companyId = :companyId', { companyId })
    .andWhere('param.parameterType = :parameterType', { parameterType })
    .andWhere('param.effectiveDate <= :referenceDate', { referenceDate })
    .andWhere('param.deletedAt IS NULL')
    .orderBy('param.effectiveDate', 'DESC')
    .getOne();
}
```

### 7.6 `isVigente` — Campo Calculado (Regla 6 del PRD)

```typescript
// En TenantConfigService — método de mapeo
private mapRepresentativeToDto(entity: LegalRepresentative): LegalRepresentativeResponseDto {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isVigente =
    entity.fechaFinPoder === null ||
    new Date(entity.fechaFinPoder) >= today;

  return { ...entity, isVigente };
}
```

### 7.7 Carga y Reemplazo de Archivos (Cloudinary)

1. **Validación:** Se admite `application/pdf`, `image/jpeg`, `image/png` (máx 5MB).
2. **Subida:** Se utiliza `MediaService.uploadDocument()` (exportado por `MediaModule`).
3. **Reemplazo/Eliminación:** Al actualizar con un nuevo archivo o enviar `removeFile: true`, se elimina el activo anterior en Cloudinary usando su `filePublicId`.

---

## 8. Excepciones

| Clase | HTTP Status | Mensaje |
|:---|:---:|:---|
| `InvalidRucDvException` | `400` | `RUC dígito verificador inválido. Esperado: {X}, recibido: {Y}` |
| `LegalProfileAlreadyExistsException` | `409` | `La empresa ya tiene un perfil legal registrado` |
| `LegalProfileNotFoundException` | `404` | `Perfil legal no encontrado para esta empresa` |
| `LegalRepresentativeNotFoundException` | `404` | `Representante legal no encontrado` |
| `RegistroPatronalNotFoundException` | `404` | `Registro patronal no encontrado para esta empresa` |
| `PayrollParameterNotFoundException` | `404` | `Parámetro de nómina no encontrado` |
| `LegalDocumentNotFoundException` | `404` | `Documento legal no encontrado` |
| `DocumentExpiryLockedException` | `422` | `La fecha de vencimiento de este tipo de documento no es editable` |

---

## 9. Eventos de Dominio

| Evento | Cuándo se emite | Payload |
|:---|:---|:---|
| `tenant-config.parameter.created` | Al crear un `PayrollParameter` exitosamente | `{ companyId, parameterType, valor, effectiveDate }` |
| `tenant-config.legal-profile.updated` | Al actualizar `TenantLegalProfile` | `{ companyId, ruc, razonSocial }` |
| `tenant-config.legal-document.uploaded` | Al subir un archivo de respaldo | `{ companyId, documentId, fileUrl }` |
| `tenant-config.legal-document.deleted` | Al eliminar un archivo (vía removeFile o DELETE) | `{ companyId, documentId, publicId }` |

```typescript
// Ejemplo en TenantConfigService.createPayrollParameter()
this.eventEmitter.emit('tenant-config.parameter.created', {
  companyId,
  parameterType: entity.parameterType,
  valor: entity.valor,
  effectiveDate: entity.effectiveDate,
});
```

El `PayrollModule` puede registrar un listener `@OnEvent('tenant-config.parameter.created')` para invalidar cachés futuras.

---

## 10. Integración con PayrollModule

### Exportaciones de `TenantConfigModule`

```typescript
@Module({
  // ...
  exports: [
    PayrollParameterRepository,    // Motor de nómina usa findCurrent()
    TenantLegalProfileRepository,
    RegistroPatronalRepository,
  ],
})
export class TenantConfigModule {}
```

### Actualización de `PayrollModule`

```typescript
@Module({
  imports: [
    // ELIMINAR de TypeOrmModule.forFeature:
    //   - RegistroPatronal (migrado a tenant-config)
    //   - EmpresaConfigPayroll (migrado a tenant-config)
    TenantConfigModule,             // Importar para acceder a PayrollParameterRepository
    CompaniesModule,
    TypeOrmModule.forFeature([
      PayrollPeriod,
      PayslipDetail,
      AuditLogPayroll,
      StaffMember,
      Company,
    ]),
  ],
  // ...
})
export class PayrollModule {}
```

> **Regla anti-circular:** `TenantConfigModule` importa `CompaniesModule`. `PayrollModule` importa `TenantConfigModule`. No hay ciclos. El Motor de Nómina es consumidor, no propietario (Supuesto 4 del PRD).

---

## 11. Migración de Base de Datos

### Estrategia: Migración Destructiva (ADR-1)

La migración:
1. **Elimina** las tablas legacy `empresa_config_payroll` y la `registro_patronal` antigua.
2. **Crea** las 5 nuevas tablas con índices completos.

### Comandos

```bash
# Paso 1: Después de crear las 5 entidades (Tarea 2)
npm run migration:generate -- --name=CreateTenantConfigModule

# Paso 2: Auditar el SQL generado en src/database/migrations/
# Verificar:
#   - DROP TABLE IF EXISTS empresa_config_payroll
#   - DROP TABLE IF EXISTS registro_patronal (la antigua)
#   - CREATE TABLE tenant_legal_profiles (con UNIQUE companyId)
#   - CREATE TABLE legal_representatives
#   - CREATE TABLE registro_patronal (nueva estructura)
#   - CREATE TABLE payroll_parameters (sin updatedAt)
#   - CREATE TABLE legal_documents

# Paso 3: Ejecutar
npm run migration:run
```

### Índices críticos a verificar en el SQL generado

```sql
-- tenant_legal_profiles
CREATE UNIQUE INDEX ON "tenant_legal_profiles" ("companyId");

-- payroll_parameters (doble índice compuesto — crítico para performance del motor)
CREATE INDEX ON "payroll_parameters" ("companyId", "effectiveDate");
CREATE INDEX ON "payroll_parameters" ("companyId", "parameter_type");

-- legal_documents
CREATE INDEX ON "legal_documents" ("companyId", "document_type");

-- registro_patronal
CREATE UNIQUE INDEX ON "registro_patronal" ("companyId");
```

---

## 12. Plan de Implementación Atómico

### Tarea 1: Enums y Constantes (prerequisito absoluto)
- [X] `src/tenant-config/constants/tenant-config.enums.ts`
  - `TipoEmpresa`: `FISICA | JURIDICA`
  - `TipoPersona`: `FISICA | JURIDICA`
  - `TipoDocumentoIdentidad`: `CI | PASAPORTE`
  - `Genero`: `M | F | NO_BINARIO`
  - `EstadoCivil`: `SOLTERO | CASADO | DIVORCIADO | VIUDO | UNION_DE_HECHO`
  - `CategoriaRiesgoIPS`: `MINIMO | BAJO | MEDIO | ALTO | MUY_ALTO`
  - `TipoParametroNomina`: `SMLV | TASA_IPS_OBRERO | TASA_IPS_PATRONAL | LIMITE_HORAS_DIURNA | LIMITE_HORAS_NOCTURNA | LIMITE_HORAS_MIXTA`
  - `TipoValorParametro`: `CURRENCY | PERCENTAGE | HOURS | DAYS` (Default: `CURRENCY`)
  - `TipoDocumentoLegal`: `CEDULA_TRIBUTARIA | CONSTANCIA_SET | DECLARACION_RENTA_101`

---

### Tarea 2: Entidades y Migración
- [X] `src/tenant-config/entities/tenant-legal-profile.entity.ts`
- [X] `src/tenant-config/entities/legal-representative.entity.ts`
- [X] `src/tenant-config/entities/registro-patronal.entity.ts`
- [X] `src/tenant-config/entities/payroll-parameter.entity.ts`
- [X] `src/tenant-config/entities/legal-document.entity.ts`
- [X] Registrar las 5 entidades en TypeORM y verificar tablas en DB
- [X] Auditar base de datos — verificar índices y tablas de tenant-config creadas

---

### Tarea 3: Interfaces de Repositorio
- [X] `src/tenant-config/interfaces/i-tenant-config-repository.interface.ts`
  - `ITenantLegalProfileRepository`: `findByCompanyId`, `create`, `update`
  - `ILegalRepresentativeRepository`: `findAllByCompanyId`, `findOneByIdAndCompanyId`, `create`, `update`, `softDelete`
  - `IEmployerRegistrationRepository`: `findByCompanyId`, `upsert`
  - `IPayrollParameterRepository`: `create`, `findPaginated`, `findCurrent(companyId, parameterType, asOf?)`, `softDeleteById`
  - `ILegalDocumentRepository`: `findAllByCompanyId`, `findOneByIdAndCompanyId`, `create`, `update`, `softDelete`

---

### Tarea 4: Repositorios
- [X] `src/tenant-config/repositories/tenant-legal-profile.repository.ts`
- [X] `src/tenant-config/repositories/legal-representative.repository.ts`
- [X] `src/tenant-config/repositories/employer-registration.repository.ts`
- [X] `src/tenant-config/repositories/payroll-parameter.repository.ts` (implementado `findCurrent()` con query builder)
- [X] `src/tenant-config/repositories/legal-document.repository.ts`

---

### Tarea 5: Excepciones
- [X] `src/tenant-config/exceptions/invalid-ruc-dv.exception.ts` → `400`
- [X] `src/tenant-config/exceptions/legal-profile-already-exists.exception.ts` → `409`
- [X] `src/tenant-config/exceptions/legal-profile-not-found.exception.ts` → `404`
- [X] `src/tenant-config/exceptions/legal-representative-not-found.exception.ts` → `404`
- [X] `src/tenant-config/exceptions/employer-registration-not-found.exception.ts` → `404`
- [X] `src/tenant-config/exceptions/payroll-parameter-not-found.exception.ts` → `404`
- [X] `src/tenant-config/exceptions/legal-document-not-found.exception.ts` → `404`
- [X] `src/tenant-config/exceptions/document-expiry-locked.exception.ts` → `422`

---

### Tarea 6: DTOs
- [X] `dto/legal-profile/create-legal-profile.dto.ts`
- [X] `dto/legal-profile/update-legal-profile.dto.ts` (`PartialType` de Create)
- [X] `dto/legal-profile/legal-profile-response.dto.ts`
- [X] `dto/legal-representative/create-legal-representative.dto.ts`
- [X] `dto/legal-representative/update-legal-representative.dto.ts`
- [X] `dto/legal-representative/legal-representative-response.dto.ts` (con `isVigente: boolean`)
- [X] `dto/employer-registration/create-employer-registration.dto.ts`
- [X] `dto/employer-registration/update-employer-registration.dto.ts`
- [X] `dto/employer-registration/employer-registration-response.dto.ts`
- [X] `dto/payroll-parameter/create-payroll-parameter.dto.ts`
- [X] `dto/payroll-parameter/query-payroll-parameter.dto.ts`
- [X] `dto/payroll-parameter/payroll-parameter-response.dto.ts`
- [X] `dto/legal-document/create-legal-document.dto.ts`
- [X] `dto/legal-document/update-legal-document.dto.ts`
- [X] `dto/legal-document/legal-document-response.dto.ts`
- [X] `src/tenant-config/dto/index.ts`

---

### Tarea 7: Servicio
- [X] `src/tenant-config/tenant-config.service.ts`
  - Inyectar los 5 repositorios
  - Inyectar `EventEmitter2`
  - Import estático de `normalizeDocumentInput` desde `../../taxpayers/utils/py-modulo11.util`
  - Implementar los 5 dominios: LegalProfile (con validación RUC/DV), LegalRepresentative (con `isVigente`), RegistroPatronal, PayrollParameter (con validación `effectiveDate` + evento), LegalDocument (con lógica locked + auto-expiry Form 101)

---

### Tarea 8: Decoradores Swagger
- [X] `src/tenant-config/decorators/tenant-config-swagger.decorators.ts`
  - Un decorador compuesto por recurso y operación
  - Incluir `@ApiHeader({ name: 'x-company-id', required: true })` en el controlador

---

### Tarea 9: Controlador
- [X] `src/tenant-config/tenant-config.controller.ts`
  - `@Controller('tenant-config')`
  - Guards a nivel de clase: `@UseGuards(JwtAuthGuard, TenantGuard, ModuleAccessGuard, RolesGuard)`
  - `@RequireModule(CompanyModule.PAYROLL)`
  - `@Roles(Role.MANAGER, Role.ADMIN)`
  - Extraer `companyId` con `@ActiveCompanyId()`
  - Delegación limpia al service

---

### Tarea 10: Módulo y Registro en App
- [X] `src/tenant-config/tenant-config.module.ts` (debe importar `MediaModule`)
- [X] `src/app.module.ts` → `TenantConfigModule` registrado
- [X] `src/payroll/payroll.module.ts` → importa `TenantConfigModule`
- [X] Actualizar `PayrollEngineService` para usar `PayrollParameterRepository.findCurrent()` en lugar de constantes hardcodeadas

---

### Tarea 11: Tests
- [X] `src/tenant-config/tenant-config.service.spec.ts`
  - Suite LegalProfile: create válido, RUC inválido → `InvalidRucDvException`, perfil duplicado → `LegalProfileAlreadyExistsException`
  - Suite LegalRepresentative: CRUD + `isVigente: false` con `fechaFinPoder` pasado
  - Suite RegistroPatronal: upsert correctamente
  - Suite PayrollParameter: create exitoso, `effectiveDate` pasado → `400`, `findCurrent()` retorna el más reciente por fecha
  - Suite LegalDocument: create CEDULA_TRIBUTARIA (locked), PATCH sobre locked → `DocumentExpiryLockedException`, Form 101 auto-calcula vencimiento, upload de archivos (PDF/imagen) y eventos emitidos
- [X] `src/tenant-config/tenant-config.controller.spec.ts`
  - Verificar guards aplicados + delegación al service con y sin archivos adjuntos
- [X] `npm test -- src/tenant-config` — 3 suites pasadas, 44 tests pasados (100% éxito)

---

## Resumen de Dependencias por Tarea

```mermaid
graph TD
    T1[Tarea 1: Enums] --> T2[Tarea 2: Entidades + Migración]
    T2 --> T3[Tarea 3: Interfaces]
    T3 --> T4[Tarea 4: Repositorios]
    T1 --> T5[Tarea 5: Excepciones]
    T1 --> T6[Tarea 6: DTOs]
    T4 --> T7[Tarea 7: Servicio]
    T5 --> T7
    T6 --> T7
    T7 --> T8[Tarea 8: Swagger Decorators]
    T8 --> T9[Tarea 9: Controlador]
    T9 --> T10["Tarea 10: Módulo + Registro App"]
    T10 --> T11[Tarea 11: Tests]
```

---

## Próximos Pasos

1. **`/db-sync-migration`** — Generar y auditar la migración destructiva de las tablas legacy antes de implementar.
2. **`/implement-feature`** — Implementar capa por capa siguiendo el plan atómico (Tareas 1 → 11), referenciando este RFC.
3. **`/generate-tests`** — Después de implementar el service, generar suite de tests con cobertura ≥ 80%.
