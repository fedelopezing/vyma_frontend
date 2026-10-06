# RFC-027: Payroll Engine (Motor de Liquidación de Nómina Multi-Tenant)

## 1. Visión y Fases de Implementación (Phasing)

Dado el nivel de complejidad y los requerimientos de cumplimiento (MTESS, IPS) identificados en el PRD, el desarrollo de este módulo se estructuró en dos fases con alineación directa al ecosistema de configuración patronal (RFC-028).

> [!NOTE]
> **Alineación Arquitectural Post RFC-028 (`tenant-config`):**
> 1. `RegistroPatronal` y `EmpresaConfig` fueron extraídos y refactorizados dentro de `src/tenant-config/` (`TenantLegalProfile`, `EmployerRegistration`, `PayrollParameter`).
> 2. Las tasas macro-económicas (IPS Obrero, IPS Patronal, SMLV) ya no son constantes fijas ni se configuran en `payroll`. Se consultan dinámicamente vía `PayrollParameterRepository.findCurrent(companyId, parameterType, asOf)` en tiempo de ejecución.
> 3. Nomenclatura del módulo migrada 100% a inglés (`PayrollPeriod`, `PayslipDetail`, `AuditLogPayroll`).

### Fase 1: MVP Crítico (Implementado)
- Integración con `TenantConfigModule`: Consumo de parámetros laborales dinámicos con *Effective Dating*.
- Entidad y State Machine de `PayrollPeriod` (`OPEN`, `DRAFT`, `ADJUSTMENT`, `APPROVED`, `CLOSED`).
- Motor de Cálculo Base (Síncrono Transaccional): Salario base proporcional y cálculo dinámico de IPS Obrero (según `TASA_IPS_OBRERO`) e IPS Patronal (`TASA_IPS_PATRONAL`).
- Ajustes Manuales y Auditoría (`AuditLogPayroll`) con captura del monto previo real (`previousAmount`).
- Cierre y Congelamiento Criptográfico con hash determinista SHA-256 (64 hex characters).
- Roles de liquidación: Operación del ciclo de vida (cálculo, ajustes, aprobación y freeze) habilitada para `Role.ADMIN` y `Role.MANAGER`.

### Fase 2: Automatización y Escalabilidad (Futuro)
- Integración con Asistencias: Cálculo automático de llegadas tardías y ausencias.
- Motor de Cálculo Complejo: Lógica _Day-Cross_ (Horas extras diurnas vs nocturnas con límites `LIMITE_HORAS_DIURNA`, `LIMITE_HORAS_NOCTURNA`, `LIMITE_HORAS_MIXTA` desde `tenant-config`) y Bonificación Familiar automática (validación de legajo con parámetro `SMLV` dinámico).
- Escalabilidad (BullMQ): Procesamiento asíncrono del cálculo para empresas de gran volumen (>5,000 empleados).
- Salidas Avanzadas: Exportaciones bancarias (Itaú, Continental), archivo REI (IPS) estructurado y plantilla REGOBPAT (consumiendo `EmployerRegistration` con `ipsEmployerNumber` y `mtessReopNumber`, junto a `TenantLegalProfile`).

---

## 2. Estructura del Módulo

```text
src/payroll/
├── payroll.module.ts                   # Importa TypeOrmModule, CompaniesModule, TenantConfigModule
├── controllers/
│   ├── payroll.controller.ts           # Endpoints del ciclo de vida (OPEN->DRAFT->ADJUSTMENT->APPROVED->CLOSED)
│   └── payroll.controller.spec.ts      # Tests unitarios del controlador y roles
├── services/
│   ├── payroll-engine.service.ts       # Motor de cálculo dinámico inyectando PayrollParameterRepository
│   ├── payroll-engine.service.spec.ts  # Tests unitarios del motor (tasas dinámicas, fail-fast)
│   ├── payroll-state.service.ts        # Transiciones de estado transaccionales, auditoría y hash SHA-256
│   └── payroll-state.service.spec.ts   # Tests de la máquina de estados, hash determinista y previousAmount
├── constants/
│   ├── payroll.enums.ts                # PayrollStatus, ConceptType
│   └── index.ts
├── decorators/
│   └── payroll-swagger.decorators.ts   # Decoradores OpenAPI / Swagger
├── dto/
│   ├── create-period.dto.ts
│   ├── create-adjustment.dto.ts
│   └── index.ts
├── entities/
│   ├── payroll-period.entity.ts        # Tabla payroll_periods
│   ├── payslip-detail.entity.ts        # Tabla payslip_details
│   ├── audit-log-payroll.entity.ts     # Tabla audit_logs_payroll
│   └── index.ts
├── exceptions/
│   ├── period-not-found.exception.ts
│   ├── period-invalid-state.exception.ts
│   └── index.ts
├── interfaces/
│   ├── i-payroll-repository.interface.ts # IPayrollPeriodRepository, IPayslipDetailRepository
│   └── index.ts
└── repositories/
    ├── payroll-period.repository.ts    # Implementa IPayrollPeriodRepository (con runTransaction)
    ├── payslip-detail.repository.ts    # Implementa IPayslipDetailRepository (con findByConcept)
    └── index.ts
```

---

## 3. Esquema de Base de Datos (Entidades Core)

### Tabla: `payroll_periods`
- `id` (UUID, PK)
- `company_id` (BIGINT, FK a `companies`, Index)
- `start_date` (DATE)
- `end_date` (DATE)
- `status` (ENUM: `'OPEN'`, `'DRAFT'`, `'ADJUSTMENT'`, `'APPROVED'`, `'CLOSED'`)
- `integrity_hash` (VARCHAR(64), nullable — SHA-256 hex)
- `created_by_id` (BIGINT)
- `created_at`, `updated_at`, `deleted_at` (TIMESTAMPTZ)

### Tabla: `payslip_details`
- `id` (UUID, PK)
- `payroll_period_id` (UUID, FK a `payroll_periods`, onDelete CASCADE, Index)
- `staff_member_id` (BIGINT, FK a `staff_members`, onDelete CASCADE, Index)
- `concept` (VARCHAR(150), ej. `'BASE_SALARY'`, `'IPS_WORKER_9%'`)
- `type` (ENUM: `'EARNING'`, `'DEDUCTION'`)
- `amount` (NUMERIC(12, 2))
- `is_manual` (BOOLEAN, default: false)
- `created_at`, `updated_at`, `deleted_at` (TIMESTAMPTZ)

### Tabla: `audit_logs_payroll`
- `id` (UUID, PK)
- `payroll_period_id` (UUID, FK a `payroll_periods`, onDelete CASCADE, Index)
- `staff_member_id` (BIGINT, FK a `staff_members`, Index)
- `user_id` (BIGINT, quién realizó el ajuste)
- `concept` (VARCHAR(150))
- `previous_amount` (NUMERIC(12, 2))
- `new_amount` (NUMERIC(12, 2))
- `justification` (TEXT)
- `created_at` (TIMESTAMPTZ)

*(Las entidades de configuración patronal y macro-parámetros residen en `employer_registrations`, `tenant_legal_profiles` y `payroll_parameters` administradas por `TenantConfigModule`).*

---

## 4. API Endpoints (Fase 1 MVP)

| Method | Path | Auth | Roles/Guard | Request DTO | Response | Descripción |
|:---|:---|:---|:---|:---|:---|:---|
| POST | `/payroll/periods` | JWT + Tenant | `ADMIN`, `MANAGER` | `CreatePeriodDto` | `PayrollPeriod` (`OPEN`) | Abre un nuevo periodo |
| GET  | `/payroll/periods` | JWT + Tenant | `ADMIN`, `MANAGER` | - | `PayrollPeriod[]` | Lista periodos del tenant |
| GET  | `/payroll/periods/:id` | JWT + Tenant | `ADMIN`, `MANAGER` | - | `PayrollPeriod` + details | Obtiene periodo y liquidaciones |
| POST | `/payroll/periods/:id/calculate` | JWT + Tenant | `ADMIN`, `MANAGER` | - | `{ message: string }` | Ejecuta cálculo y pasa a `DRAFT` |
| PATCH| `/payroll/periods/:id/adjustments` | JWT + Tenant | `ADMIN`, `MANAGER` | `CreateAdjustmentDto` | `{ message: string }` | Agrega ajuste manual y pasa a `ADJUSTMENT` |
| POST | `/payroll/periods/:id/approve` | JWT + Tenant | `ADMIN`, `MANAGER` | - | `{ message: string }` | Aprueba periodo y pasa a `APPROVED` |
| POST | `/payroll/periods/:id/freeze` | JWT + Tenant | `ADMIN`, `MANAGER` | - | `{ message: string }` | Genera SHA-256 y pasa a `CLOSED` |

---

## 5. Eventos de Dominio

| Evento | Cuándo se dispara | Listener | Propósito |
|:---|:---|:---|:---|
| `payroll.period.calculated` | Fin del motor de cálculo masivo | Notificaciones | Avisa a HR que el borrador está listo. |
| `payroll.period.frozen` | Al cerrar y generar el hash | Exportaciones | Pre-genera PDFs de recibos en background (Fase 2). |

---

## 6. Preguntas Abiertas / Riesgos (Q&A) y Decisiones

1. **Volumen del MVP:** Para la Fase 1, el cálculo opera de forma síncrona dentro de `runInTransaction`. Carga objetivo: hasta 500 empleados por tenant. BullMQ se incorpora en Fase 2.
2. **Dependencia de Roles:** Los Managers de cada tenant son responsables directos de operar la nómina completa, incluyendo la aprobación (`approve`) y el congelamiento definitivo (`freeze`). Ambos endpoints admiten tanto `Role.ADMIN` como `Role.MANAGER`.
3. **Manejo de Parámetros Laborales Faltantes:** Si no se encuentran parámetros `TASA_IPS_OBRERO` o `TASA_IPS_PATRONAL` vigentes para la fecha del periodo en `tenant-config`, el motor falla de inmediato con `BadRequestException` (fail-fast, sin suposiciones tácitas).
4. **Algoritmo de Integridad:** Se utiliza SHA-256 ordenado determinísticamente (`staffMemberId-concept-type-amount`), garantizando un hash hexadecimal de 64 caracteres inmutable.

---

## 7. Plan de Implementación Atómico (Fase 1 MVP)

### Tarea 1: Constants e Interfaces
- [x] `src/payroll/constants/payroll.enums.ts` (`PayrollStatus`, `ConceptType`)
- [x] `src/payroll/interfaces/i-payroll-repository.interface.ts` (`IPayrollPeriodRepository`, `IPayslipDetailRepository`)

### Tarea 2: Entidades y Migración DB (Nomenclatura 100% en inglés)
- [x] `src/payroll/entities/payroll-period.entity.ts`
- [x] `src/payroll/entities/payslip-detail.entity.ts`
- [x] `src/payroll/entities/audit-log-payroll.entity.ts`
- [x] Migración TypeORM aplicada con esquemas unificados en inglés

### Tarea 3: DTOs
- [x] `src/payroll/dto/create-period.dto.ts`
- [x] `src/payroll/dto/create-adjustment.dto.ts`
- [x] `src/payroll/dto/index.ts`

### Tarea 4: Repositorios
- [x] `src/payroll/repositories/payroll-period.repository.ts` (Implementa `IPayrollPeriodRepository` con `runTransaction`)
- [x] `src/payroll/repositories/payslip-detail.repository.ts` (Implementa `IPayslipDetailRepository` con `findByConcept`)

### Tarea 5: Servicios (Core Engine & Integración Dinámica)
- [x] `src/payroll/services/payroll-engine.service.ts` (Inyecta `PayrollParameterRepository`, resuelve tasas IPS dinámicas por fecha)
- [x] `src/payroll/services/payroll-state.service.ts` (Máquina de estados, auditoría con `previousAmount` real, SHA-256 hash)

### Tarea 6: Controladores
- [x] `src/payroll/controllers/payroll.controller.ts` (Ciclo de vida, guards, roles `ADMIN` y `MANAGER` para cálculo, ajustes, approve y freeze)
- [x] `src/payroll/decorators/payroll-swagger.decorators.ts`

### Tarea 7: Módulo
- [x] `src/payroll/payroll.module.ts` importando `TenantConfigModule` y `CompaniesModule`

### Tarea 8: Tests (Unit & Coverage)
- [x] `src/payroll/services/payroll-state.service.spec.ts` (Máquina de estados, SHA-256, determinismo, previousAmount)
- [x] `src/payroll/services/payroll-engine.service.spec.ts` (Matemática IPS dinámica, fail-fast si faltan parámetros)
- [x] `src/payroll/controllers/payroll.controller.spec.ts` (Validación de endpoints y metadata de roles)
