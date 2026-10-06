# PRD: Módulo de Liquidación de Nómina y Salarios — Motor de Liquidación (Payroll Engine) Multi-Tenant

## 1. Visión General (Overview)
- **Objetivo del Producto:** Actuar como el motor crítico de cumplimiento para procesar ingresos y deducciones salariales de manera exacta y bajo la normativa de Paraguay (MTESS, IPS). Su meta es garantizar la seguridad jurídica, mitigar contingencias legales y mantener la inmutabilidad de la nómina una vez procesada.
- **Audiencia Objetivo:** Administradores de tenants (`Role.ADMIN` / Gerencia Financiera / RRHH), Operadores de RRHH (`Role.MANAGER`), Auditores, y Trabajadores (acceso a sus recibos).
- **Métricas de Éxito / KPIs:** Reducción del tiempo de cálculo de nómina en un 90%, cero multas por errores en presentaciones al MTESS/IPS, 100% de conciliación con registros de asistencia/agendamiento.

### Resumen Ejecutivo de Arquitectura (Alineación Post RFC-028)
> [!NOTE]
> **Desacoplamiento de Parámetros y Configuración Patronal (RFC-028):**
> Los parámetros macro-económicos (SMLV, Tasas IPS Obrero 9% y Patronal 16.5%) y los datos patronales (`RegistroPatronal`, perfil tributario) **no pertenecen al módulo de nómina** ni están hardcodeados en el código.
> 1. Pertenecen al módulo `TenantConfigModule` (`payroll_parameters`, `tenant_legal_profiles`, `tenant_employer_registrations`).
> 2. Cuentan con vigencia temporal (*Effective Dating*) e inmutabilidad garantizada por diseño (ADR-3).
> 3. El `PayrollEngineService` consume dinámicamente `PayrollParameterRepository.findCurrent(companyId, parameterType, asOf)` usando la fecha de inicio del periodo (`startDate`).
> 4. Si el tenant no configuró sus tasas de IPS para la fecha del periodo, el motor aplica fail-fast con `BadRequestException` (400), evitando cálculos con suposiciones erróneas.

## 2. Contexto Multi-Tenant y Verticales
- **Aislamiento de Datos:** La información salarial, periodos, liquidaciones y bitácoras de auditoría se aíslan estrictamente por `companyId` (validado mediante `TenantGuard` y cabecera obligatoria `x-company-id`). Las reglas nacionales (ej. SMLV, tasas de IPS) son gestionadas por cada tenant con vigencia histórica.
- **Feature Flags / Configuración por Vertical:** Dependiendo del modelo del cliente (ej. Servicios en campo vs. In-house), las entradas variables diferirán. Para servicios, los ingresos incluyen comisiones cruzadas con el Módulo de Agendamiento. Para personal fijo con control de horarios, se activan validaciones de asistencia con geocerca.

## 3. Alcance Funcional (Scope)
### A. Backend NestJS (Este Proyecto)
- [x] **Consumo de Entidades de Configuración Patronal:** Integración con `TenantConfigModule` para lectura de `EmployerRegistration`, `TenantLegalProfile` y parámetros dinámicos de `PayrollParameter`.
- [x] **Motor de Cálculo (Payroll Engine):** Servicio central que aplica fórmulas legales: consulta dinámica de tasas de IPS obrero y patronal, cálculo de salario base proporcional, y en Fase 2: cruce de horas extras (Day-cross diurno/nocturno), Bonificación Familiar condicionada al Legajo (documento verificado), Aguinaldo (SAC) y deducciones por ausencias.
- [x] **Máquina de Estados de Nómina:** Controladores y guards para orquestar los estados del `PayrollPeriod` (`OPEN` ➔ `DRAFT` ➔ `ADJUSTMENT` ➔ `APPROVED` ➔ `CLOSED`) y bloquear modificaciones cuando el estado sea `APPROVED` o `CLOSED`.
- [x] **Sistema de Auditoría Inmutable:** Registro de cambios en la fase de Ajustes a través de `AuditLogPayroll` (Usuario, Fecha, Justificación, Monto Anterior real y Monto Nuevo).
- [x] **Cierre y Congelamiento Criptográfico:** Generación de hash SHA-256 determinista sobre el detalle consolidado de liquidaciones en la transición a `CLOSED`.
- [x] **Generador de Exportaciones y Archivos Legales (Fase 1/2):** Endpoints y jobs para la creación de archivos TXT/CSV requeridos por bancos (Itaú, Continental), REI (IPS), REGOBPAT (MTESS) y generación de Recibos de Sueldo en PDF (con soporte para firma digital).

### B. Clientes Consumidores (Mobile / Web Admin / Portal)
- [x] Panel de administración web para visualizar el ciclo de vida de la nómina, ejecutar recálculos masivos, aplicar ajustes manuales y descargar archivos exportables.
- [x] Onboarding interactivo para configurar detalles patronales y parámetros macro-económicos en `tenant-config`.
- [x] App móvil/Portal del empleado para consultar y firmar recibos de sueldo digitales.

### C. Fuera de Alcance (Out of Scope)
- [x] Pagos automatizados directos (SWIFT o integración bidireccional API de pago con bancos); la salida es mediante archivos estructurados (TXT/CSV).
- [x] Contratación de personal y reclutamiento (corresponde a otro módulo).

## 4. Ciclo de Vida y Máquina de Estados
- **Entidad Principal:** `PayrollPeriod` (`payroll_periods`)
- **Matriz de Transiciones:**
  | Estado Inicial | Evento / Disparador | Estado Final | Regla / Validación Requerida | Rol Requerido |
  |:---|:---|:---|:---|:---|
  | `OPEN` (Apertura) | Inicia procesamiento masivo | `DRAFT` (Borrador) | Valida parámetros legales vigentes (`TASA_IPS_OBRERO`, `TASA_IPS_PATRONAL`) desde `tenant-config`. | `ADMIN`, `MANAGER` |
  | `DRAFT` | Ajuste manual o carga de variables | `ADJUSTMENT` (Ajustes) | Permite cálculos ilimitados y registra en `AuditLogPayroll` con `previousAmount` real. | `ADMIN`, `MANAGER` |
  | `ADJUSTMENT` | Recálculo o ajuste adicional | `ADJUSTMENT` / `DRAFT` | Re-evalúa totales y permite nuevos ajustes. | `ADMIN`, `MANAGER` |
  | `DRAFT` / `ADJUSTMENT` | Aprobación de liquidación | `APPROVED` (Aprobación)| Bloqueo de edición de variables operativas. | `ADMIN`, `MANAGER` |
  | `APPROVED` | Congelamiento definitivo (Freeze) | `CLOSED` (Cerrado/Congelado)| Bloqueo permanente. Genera sello criptográfico SHA-256 determinista. | `ADMIN`, `MANAGER` |

## 5. Reglas de Negocio (Business Rules)
- **Regla 1 (Parámetros Dinámicos y Decoupled):** Las tasas de IPS y SMLV se consultan en tiempo de ejecución desde `PayrollParameterRepository` según la fecha de inicio del periodo (`startDate`). Si el tenant no tiene tasas vigentes, el motor aborta con `BadRequestException`.
- **Regla 2 (Horas Extras - Day Cross):** Si una jornada cruza las 20:00 hs, el sistema debe fraccionar y aplicar el recargo de forma diferencial (50% Diurna, 30% Nocturna) — Fase 2.
- **Regla 3 (Bonificación Familiar):** Condicionada a la existencia de un "Documento Verificado" en el Legajo Digital. En caso afirmativo, aplica el 5% del SMLV vigente obtenido de `PayrollParameter` — Fase 2.
- **Regla 4 (Inmutabilidad Criptográfica de Registro):** Una vez en estado `CLOSED`, ningún registro asociado a ese `PayrollPeriod` puede ser alterado o borrado, ni siquiera por roles `SUPER_ADMIN`. La integridad se valida mediante hash SHA-256.
- **Regla 5 (Validación de Ingreso Mínimo):** Tras deducciones operativas (préstamos, vales), el neto a cobrar del empleado no puede ser inferior al mínimo legal establecido en protección del salario.
- **Regla 6 (Seguridad y Roles Operativos):** Todo el ciclo de vida de liquidación (apertura, cálculo, ajustes manuales, aprobación y congelamiento) puede ser operado por roles `Role.ADMIN` y `Role.MANAGER`. Los ajustes requieren justificación obligatoria.

## 6. Requerimientos No Funcionales (NFR)
- **Seguridad:** Aislamiento lógico multi-tenant en todas las consultas mediante cabecera `x-company-id` y validación en `TenantGuard`.
- **Rendimiento:** El motor de cálculo para MVP opera de forma síncrona optimizada en bloque dentro de una transacción (`runInTransaction`). Para empresas de más de 5,000 empleados (Fase 2) se orquestará mediante BullMQ.
- **Resiliencia e Integridad:** Todas las operaciones de transición de estado, cálculo masivo, inserción de ajustes y congelamiento se ejecutan dentro de transacciones de base de datos gestionadas con `EntityManager`.
- **Criptografía:** Hash de integridad calculado con algoritmo SHA-256 sobre las tuplas de liquidación ordenadas determinísticamente (`staffMemberId-concept-type-amount`).

## 7. Criterios de Aceptación (User Stories - Formato Gherkin)
### Historia 1: Cálculo de nómina en estado borrador con parámetros dinámicos
- **Dado que** soy un administrador u operador del tenant (`ADMIN` o `MANAGER`),
- **Y** el `PayrollPeriod` está en `OPEN`,
- **Y** existen parámetros `TASA_IPS_OBRERO` y `TASA_IPS_PATRONAL` vigentes en `tenant-config`,
- **Cuando** lanzo el cálculo masivo enviando una petición POST a `/payroll/periods/:id/calculate`,
- **Entonces** el sistema procesa los haberes y deducciones aplicando las tasas dinámicas configuradas y cambia el estado del periodo a `DRAFT`.
- **Pero si** no existen parámetros IPS configurados para el tenant,
- **Entonces** la petición falla inmediatamente con `400 Bad Request` indicando la necesidad de configurar los parámetros en `tenant-config`.

### Historia 2: Ajuste manual con auditoría y valor previo
- **Dado que** la nómina está en `DRAFT` o `ADJUSTMENT` y soy `MANAGER` o `ADMIN`,
- **Cuando** agrego o modifico un concepto operativo enviando un PATCH a `/payroll/periods/:id/adjustments` con justificación,
- **Entonces** el sistema persiste el ajuste en `payslip_details`, registra una entrada en `audit_logs_payroll` con el `previousAmount` real y el `newAmount`, y transiciona el periodo a `ADJUSTMENT`.

### Historia 3: Aprobación de nómina por Administrador o Manager
- **Dado que** la nómina está en `DRAFT` o `ADJUSTMENT`,
- **Cuando** un usuario con rol `MANAGER` o `ADMIN` invoca `POST /payroll/periods/:id/approve`,
- **Entonces** el periodo transiciona exitosamente a `APPROVED` y queda bloqueado para recálculos y ajustes adicionales.

### Historia 4: Congelamiento e inmutabilidad SHA-256
- **Dado que** la nómina fue aprobada (`APPROVED`),
- **Cuando** un usuario con rol `MANAGER` o `ADMIN` confirma el cierre definitivo vía `POST /payroll/periods/:id/freeze`,
- **Entonces** se cambia el estado a `CLOSED`, se genera el hash SHA-256 determinista de 64 caracteres en `integrityHash`, y cualquier intento de modificar o recalcular el periodo retorna `403 Forbidden`.

### Historia 5: Generación de archivo de exportación REI
- **Dado que** el periodo está `CLOSED`,
- **Cuando** solicito la descarga para el portal de IPS (`GET /payroll/periods/:id/export/rei`),
- **Entonces** el sistema compila la información requerida en un archivo TXT formateado según la especificación técnica del REI y devuelve el archivo.

