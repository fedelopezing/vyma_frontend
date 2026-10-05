# PRD: Módulo de Configuración Patronal y Parámetros del Tenant (Paraguay Core)

> **Versión:** 1.0  
> **Estado:** Aprobado — Listo para RFC  
> **Origen:** Discovery [`docs/discovery/Modulo de Gestion Patronal.md`](../discovery/Modulo%20de%20Gestion%20Patronal.md)  
> **Fecha:** 2026-09-24

---

## 1. Visión General (Overview)

- **Objetivo del Producto:** Constituir el **Cerebro Legal y Fiscal** del Tenant: centralizar la identidad jurídica, los registros patronales (IPS/MTESS) y los parámetros macroeconómicos laborales de cada empresa bajo la normativa paraguaya (SUACE, SET/DNIT, IPS, MTESS). Este módulo es el **prerequisito de datos** para que el Motor de Nómina (RFC-027) calcule haberes con exactitud legal y sin intervención manual redundante.

- **Audiencia Objetivo:**  
  - **Manager del Tenant:** Rol principal. Autogestiona toda la configuración patronal de su empresa vía endpoints REST.  
  - **SuperAdmin (VYMA):** No gestiona configuración patronal; solo administra tenants (activar/desactivar empresas). No tiene acceso a los datos privados del tenant.

- **Métricas de Éxito / KPIs:**  
  - 100% de los cálculos de nómina usan parámetros provenientes de este módulo (eliminando valores hardcodeados en el motor).  
  - 0 errores de validación de RUC y dígito verificador en registros patronales.  
  - Trazabilidad completa: cada cambio en parámetros SMLV o tasas IPS debe tener un registro de vigencia (`effectiveDate`) para retroactivos.

---

## 2. Contexto Multi-Tenant y Verticales

- **Aislamiento de Datos:** Toda entidad de este módulo lleva `companyId` (FK a `companies.id`) con índice obligatorio. El `TenantGuard` garantiza que ningún Manager puede leer ni modificar la configuración de otra empresa. La identidad legal y los parámetros de nómina son datos de máxima confidencialidad.

- **Feature Flags / Configuración por Vertical:**  
  - El campo `tipoEmpresa` (`FISICA` / `JURIDICA`) determina los campos obligatorios de identidad legal y los documentos exigidos por la SET.  
  - Para verticales de **Field Services**, los parámetros de jornada laboral (diurna/nocturna/mixta) son críticos para el cálculo de horas extras Day-Cross (Fase 2 del Motor de Nómina).  
  - Las sucursales (`BranchOffice`) y puntos de expedición son relevantes para verticales con múltiples sedes (Fase 2 de este módulo).

---

## 3. Alcance Funcional (Scope)

### A. Backend NestJS — Módulo `src/tenant-config/` (Este Proyecto — MVP Fase 1)

- [x] **Identidad Legal del Tenant (`TenantLegalProfile`):** CRUD completo de la ficha fiscal: `tipoEmpresa`, `razonSocial`, `nombreFantasia`, `ruc` (con validación de DV por algoritmo DNIT), `pais`, `ctaCatastral`, `nroFinca`.
- [x] **Representante Legal (`LegalRepresentative`):** CRUD para la ficha del firmante: tipo de persona, documento de identidad (CI/Pasaporte), nacionalidad, género, estado civil, profesión, datos de contacto y vigencia del poder (fecha inicio/fin).
- [x] **Registro Patronal Expandido (`RegistroPatronal`):** Ampliar la entidad existente en `src/payroll/` para incluir: `nroPatronalIPS`, `nroReopMTESS` y `categoriaRiesgo`. Migrar a `src/tenant-config/`.
- [x] **Parámetros Macro-Económicos con Effective Dating (`PayrollParameter`):** Tabla versionada de parámetros laborales: SMLV vigente, tasas IPS obrero/patronal, límites de jornada por tipo (diurna/mixta/nocturna). Cada registro lleva `effectiveDate` para histórico y retroactivos.
- [x] **Documentos Legales y Vencimientos (`LegalDocument`):** Registro de Cédula Tributaria/Constancia SET (vencimiento hardcodeado 31/12/3000, NroReferencia = RUC, read-only) y Declaración de Renta Form 101 (fecha de expedición + vencimiento en +1 año calendario). Lógica de alertas por proximidad de vencimiento.
- [x] **Migración de entidades existentes:** `EmpresaConfigPayroll` y `RegistroPatronal` del módulo Payroll se consolidan en este nuevo módulo.

### B. Clientes Consumidores (Mobile / Web Admin)

- [x] Formulario de onboarding paso a paso para que el Manager complete la ficha legal, representante y registros patronales al activar el módulo de nómina.
- [x] Panel de parámetros con historial de vigencia del SMLV (tabla con fechas de inicio/fin de cada valor).
- [x] Alertas visuales (badge/toast) cuando un documento legal esté próximo a vencer (< 30 días) o ya vencido.
- [x] Validación en tiempo real del dígito verificador del RUC al ingresar el número.

### C. Fuera de Alcance — Fase 2 (Out of Scope)

- [ ] **Integración SIFEN/DNIT:** Carga de certificados `.p12/.pfx`, health check de metadatos, credenciales CSC/Token, toggle de documentos habilitados (FE, NCE, NDE). Se diseñará en un RFC dedicado.
- [ ] **Sucursales y Puntos de Expedición (`BranchOffice`):** Jerarquía multi-sede, código de establecimiento, flag casa central, puntos de expedición para numeración fiscal. Requiere RFC separado.
- [ ] **Gestión Bancaria SIPAP:** Bank Master Table, convenio de empresa, validación de CBU por banco. Se integrará con el módulo de exportaciones de nómina.
- [ ] **Feriados Nacionales:** Master table con recargo automático 100%. Alcance Fase 2 del Motor de Nómina.
- [ ] **Bonificación Familiar automática:** Requiere validación contra legajo digital del empleado (Fase 2).
- [ ] **Credenciales VUE cifradas:** Almacenamiento cifrado AES-256 de credenciales externas. Ya descartado para MVP en RFC-027.

---

## 4. Ciclo de Vida y Máquina de Estados

Este módulo no tiene una máquina de estados compleja. Las entidades son de tipo **configuración viva** (siempre editables por el Manager, sin transiciones de estado) con las siguientes restricciones:

| Entidad | Unicidad | Restricción |
|:---|:---|:---|
| `TenantLegalProfile` | 1-a-1 con `Company` | Solo 1 perfil por tenant. PUT para actualizar. |
| `LegalRepresentative` | 1-a-N con `Company` | Puede haber múltiples firmantes activos. |
| `RegistroPatronal` | 1-a-1 con `Company` | Un único número patronal IPS/MTESS por tenant (MVP). |
| `PayrollParameter` | N por `Company` + `effectiveDate` | Inserción siempre como nuevo registro versionado; nunca UPDATE del monto anterior. |
| `LegalDocument` | N por `Company` + `tipoDocumento` | El tipo determina si el vencimiento es editable o locked (31/12/3000). |

> **Regla crítica de Effective Dating:** Para `PayrollParameter`, nunca se actualiza un registro existente. Cada cambio de SMLV o tasas genera un nuevo row con la fecha de vigencia. El Motor de Nómina siempre consulta el parámetro vigente al `fechaInicio` del periodo.

---

## 5. Reglas de Negocio (Business Rules)

- **Regla 1 (Validación de RUC/DV):** Al recibir el `ruc` en el payload, el backend debe ejecutar el algoritmo de dígito verificador de la DNIT. Si el DV calculado no coincide con el declarado, retorna `400 Bad Request` con mensaje descriptivo.

- **Regla 2 (Locked Documents):** `LegalDocument` de tipo `CEDULA_TRIBUTARIA` o `CONSTANCIA_SET` tiene `fechaVencimiento` permanentemente seteada a `9999-12-31` en base de datos. El backend rechaza cualquier PATCH sobre ese campo con `422 Unprocessable Entity`.

- **Regla 3 (Form 101 — Vencimiento Automático):** Al crear/actualizar un `LegalDocument` de tipo `DECLARACION_RENTA_101`, si se provee `fechaExpedicion`, el backend calcula automáticamente `fechaVencimiento = fechaExpedicion + 1 año`. No se acepta `fechaVencimiento` manual para este tipo.

- **Regla 4 (Effective Dating Inmutable):** En `PayrollParameter`, el campo `effectiveDate` no puede ser en el pasado (solo presente o futuro). Un registro con `effectiveDate` ya vencido no puede modificarse; se crea uno nuevo. Nunca se eliminan físicamente (soft-delete).

- **Regla 5 (Aislamiento de Tenant):** El Manager solo puede leer y modificar entidades cuyo `companyId` coincida con el `x-company-id` del header, validado por `TenantGuard`. Cualquier intento de acceso cruzado retorna `404 Not Found` (no revela existencia de datos de otro tenant).

- **Regla 6 (Representante Legal — Vigencia del Poder):** Si `fechaFinPoder` < `today`, el representante se marca automáticamente como `INACTIVO` en la respuesta (campo calculado, no persistido). El backend incluye un campo `isVigente: boolean` en el DTO de respuesta.

---

## 6. Requerimientos No Funcionales (NFR)

- **Seguridad:**
  - Todos los endpoints requieren `JWT` + `TenantGuard` + `RolesGuard(MANAGER)`.
  - Los parámetros de nómina (`PayrollParameter`) son de solo lectura para el Motor de Nómina; solo el Manager puede escribir.
  - Los campos `vueCredentials` (legado de `EmpresaConfigPayroll`) permanecen `nullable` y sin exposición en los DTOs de respuesta estándar. Se omiten hasta la implementación de cifrado AES-256 en Fase 2.

- **Rendimiento:**
  - `GET /tenant-config/payroll-parameters` debe soportar paginación y filtros por `effectiveDate` (rango).
  - Índices obligatorios en `(companyId, effectiveDate)` para `PayrollParameter` y en `(companyId, tipoDocumento)` para `LegalDocument`.

- **Resiliencia:**
  - Las operaciones de creación de `PayrollParameter` y `LegalRepresentative` deben ejecutarse en transacciones TypeORM para evitar estados parciales.
  - El módulo `tenant-config` **no puede tener dependencia circular** con el módulo `payroll`. El motor de nómina consumirá `PayrollParameter` importando el repositorio desde `TenantConfigModule` (export explícito).

---

## 7. Criterios de Aceptación (User Stories — Formato Gherkin)

### Historia 1: Configurar la Identidad Legal del Tenant (Onboarding)
- **Dado que** soy Manager de la empresa "Empresa XYZ SRL" y el tenant no tiene perfil legal configurado,
- **Cuando** envío `POST /api/v1/tenant-config/legal-profile` con `ruc: "80123456-7"`, `razonSocial`, `tipoEmpresa: "JURIDICA"` y demás campos SUACE,
- **Entonces** el sistema valida el DV del RUC algorítmicamente, persiste el perfil con `companyId` asociado y retorna `201 Created` con el perfil creado.

### Historia 2: Rechazar RUC con Dígito Verificador Incorrecto
- **Dado que** soy Manager e ingreso un RUC con DV erróneo (`80123456-9` cuando el correcto es `-7`),
- **Cuando** envío `POST /api/v1/tenant-config/legal-profile`,
- **Entonces** el sistema retorna `400 Bad Request` con `message: "RUC dígito verificador inválido. Esperado: 7, recibido: 9"`.

### Historia 3: Registrar un Nuevo SMLV Vigente (Effective Dating)
- **Dado que** soy Manager y el gobierno emite un nuevo decreto con SMLV de Gs. 3.000.000 vigente desde 2027-01-01,
- **Cuando** envío `POST /api/v1/tenant-config/payroll-parameters` con `{ "tipo": "SMLV", "valor": 3000000, "effectiveDate": "2027-01-01" }`,
- **Entonces** el sistema inserta un nuevo registro sin modificar el existente, retorna `201 Created`, y el motor de nómina para periodos de enero 2027 en adelante usará el nuevo valor automáticamente.

### Historia 4: Bloquear Edición de Fecha de Vencimiento en Constancia SET
- **Dado que** soy Manager y la Constancia SET tiene `fechaVencimiento: "9999-12-31"`,
- **Cuando** intento `PATCH /api/v1/tenant-config/legal-documents/:id` con `{ "fechaVencimiento": "2027-12-31" }`,
- **Entonces** el sistema retorna `422 Unprocessable Entity` con `message: "La fecha de vencimiento de este tipo de documento no es editable"`.

### Historia 5: Consultar el Representante Legal con Estado de Vigencia Calculado
- **Dado que** soy Manager y el representante legal tiene `fechaFinPoder: "2025-06-30"` (ya vencida),
- **Cuando** consulto `GET /api/v1/tenant-config/legal-representatives`,
- **Entonces** el sistema retorna el representante con `"isVigente": false` en el objeto de respuesta, sin lanzar error (la data persiste, solo el campo calculado indica el vencimiento).

### Historia 6: Aislamiento Multi-Tenant en Parámetros de Nómina
- **Dado que** soy Manager de la Empresa A (companyId: 1) con token JWT válido,
- **Cuando** consulto `GET /api/v1/tenant-config/payroll-parameters` enviando `x-company-id` de la Empresa B,
- **Entonces** el `TenantGuard` rechaza con `403 Forbidden` porque el token no pertenece a ese tenant.

---

## 8. Dependencias y Relaciones con Otros Módulos

| Módulo Dependiente | Cómo consume este módulo |
|:---|:---|
| **Payroll Engine (RFC-027)** | Lee `PayrollParameter` (SMLV, tasas IPS) al ejecutar `calculatePeriod`. |
| **Staff / Personal (RFC-012)** | Bonificación familiar necesitará el SMLV para calcular el 5% por hijo. |
| **Exportaciones REI/REGOBPAT (Fase 2)** | Usa `RegistroPatronal.nroPatronalIPS` y `nroReopMTESS` para armar archivos. |
| **Companies Module** | `companyId` FK siempre referencia a `companies.id`. Sin dependencia de lógica de negocio. |

---

## 9. Supuestos Asumidos

1. **Relación 1-a-1 con Company:** `TenantLegalProfile` y `RegistroPatronal` son únicos por tenant en el MVP. Multi-sucursal es Fase 2.
2. **Manager como actor único:** El Manager se autogestiona sin necesidad de aprobación del SuperAdmin para configurar sus propios datos fiscales.
3. **Migración de entidades existentes:** Las entidades `EmpresaConfigPayroll` y `RegistroPatronal` de `src/payroll/` serán **reemplazadas** por las nuevas entidades de `src/tenant-config/`. Se generará una migración de consolidación.
4. **El Motor de Nómina es consumidor, no propietario:** El módulo `payroll` consumirá `PayrollParameter` importando el repositorio desde `TenantConfigModule` (export explícito). No hay lógica de escritura de parámetros en el módulo `payroll`.
