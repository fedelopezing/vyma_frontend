# RFC-029: Admin — Configuración Patronal y Parámetros del Tenant

**Fecha:** 2026-10-05
**Autor:** Architect Tech Lead
**PRD:** [PRD-tenant-config.md](file:///c:/Users/fedel/Next/vyma_frontend/docs/Backend/PRD-tenant-config.md)
**RFC Backend:** [RFC-028-tenant-config.md](file:///c:/Users/fedel/Next/vyma_frontend/docs/Backend/RFC-028-tenant-config.md)
**Estado:** 📝 Borrador — Contratos sincronizados desde `http://localhost:3100/api/v1/docs#/Tenant%20Config` y **confirmados por backend** (2026-10-05)
**Próximo paso:** Revisión del humano → `/develop-module`

---

## 1. Contexto y Problema de Negocio

El Manager del tenant debe completar la **identidad legal y fiscal** de su empresa (perfil legal, representantes, registro patronal IPS/MTESS, parámetros SMLV/IPS y documentos con vencimiento) como prerequisito del Motor de Nómina. El backend ya expone `/api/v1/tenant-config/*`.

### Decisiones de UX acordadas

| Tema | Decisión |
| :--- | :--- |
| Ubicación | `/configuraciones/empresa` con tabs: Perfil legal, Representantes, Registro patronal, Parámetros, Documentos |
| Perfil y Registro patronal (1-a-1) | Formulario único crear/editar: `POST` si no existe (404), `PUT` si existe |
| Representantes (1-a-N) | Lista + CRUD en Drawer; badge "Poder vencido" según `isVigente` |
| Parámetros | Tabla paginada, filtro por rango `effectiveDate` y tipo, marca "Vigente", modal "Nueva vigencia". Sin edición de filas (inmutables) |
| Alertas de vencimiento | Badges en tabla de documentos + banner en el panel (<30 días / vencido). Sin toast al cargar |
| RUC | Validación DV en cliente (util puro + Vitest) con feedback inline; backend es la fuente de verdad |

### Contrato confirmado con backend ✅

> [!IMPORTANT]
> 1. **Naming:** todo el contrato está en **inglés** (camelCase). El PRD y RFC-028 backend usan español (`tipoEmpresa`, `ruc`, `valor`…) pero están desactualizados; **manda el Swagger**.
>    - Legal Profile: `companyType`, `legalName`, `tradeName`, `taxId`, `country`, `cadastralAccount`, `propertyNumber`.
>    - Employer Registration: `ipsEmployerNumber`, `mtessReopNumber`, `riskCategory`.
>    - Payroll Parameters: `parameterType`, `value`, `currency`, `effectiveDate`.
>    - Legal Representatives: `identificationNumber`, `powerStartDate`, `powerEndDate`, etc.
> 2. **Rutas:** la oficial es **`/tenant-config/employer-registrations`**. `/registro-patronal` es un alias transitorio a **deprecar**; no usarlo.
> 3. **`GET /payroll-parameters/current`:** `tipo`+`asOf` y `type`+`targetDate` son equivalentes (fallback mutuo en el controller; los duplicados en Swagger son artefacto del plugin). Se usa **`tipo` + `asOf`**. El filtro del listado es `parameterType` (+ `dateFrom`, `dateTo`, `page`, `limit`).
> 4. **Paginación (shape plano, NO `{data, meta}`):**
>    ```json
>    { "data": [{ "id": "uuid", "companyId": 1, "parameterType": "SMLV", "value": 3044000, "currency": "PYG", "effectiveDate": "2026-10-01", "description": "...", "createdAt": "ISO" }], "total": 12, "page": 1, "limit": 20 }
>    ```
> 5. **Fechas:** `object` en Swagger es limitación de reflection (`Date | string`). En JSON viajan como `string`. Envío (POST/PUT): `YYYY-MM-DD` (`@IsDateString()`); recepción: `string` (`YYYY-MM-DD` o ISO).
> 6. **404:** shape estándar NestJS `{ statusCode: 404, message: "Perfil legal no encontrado para la empresa 1", error: "Not Found" }`; la UI/action detecta `status === 404` → modo crear. **`UpdateLegalProfileDto`** = `PartialType(CreateLegalProfileDto)`: **0 campos requeridos**; si se envía `taxId` debe cumplir `XXXXXXXX-D` con DV válido.
> 7. **`ModuleAccessGuard` (`@RequireModule(PAYROLL)`, a nivel de clase):** módulo inactivo → `403 { message: "This company does not have access to the following modules: payroll", error: "Forbidden" }`. `isSuperAdmin` bypassa. La UI muestra "Módulo no habilitado".
> 8. **Header `x-company-id`:** debe ser el **UUID** de la compañía (no el ID numérico). Faltante o inválido → `400` (`"X-Company-Id header is required"` / `"X-Company-Id must be a valid UUID"`). Resuelto por `auth-headers.ts` (verificar que envíe el UUID).

Tipos generados: [tenant-config.types.ts](file:///c:/Users/fedel/Next/vyma_frontend/src/@core/types/tenant-config.types.ts) (exportados en `@core/index.ts`).

---

## 2. Arquitectura de Componentes y Límites (RSC vs Client)

Ruta: `src/app/(admin)/configuraciones/empresa/`

```
empresa/
├── page.tsx                      ← RSC. Fetch inicial paralelo (perfil, registro, representantes, documentos, parámetros p.1)
├── loading.tsx                   ← Skeleton
├── error.tsx                     ← Boundary
├── _types/index.ts
├── _schemas/                     ← Zod (*Schema)
├── _lib/
│   ├── validate-ruc.ts           ← util puro módulo 11 DNIT + validate-ruc.spec.ts
│   └── document-expiry.ts        ← util puro: estado (ok | por vencer | vencido) + spec
├── _actions/                     ← 'use server'
├── _hooks/                       ← React Query (paginación parámetros)
└── _components/
    ├── EmpresaTabs.tsx                 ('use client') shell de tabs con estado en query param
    ├── ExpiryAlertBanner.tsx           (RSC o client leaf)
    ├── LegalProfileForm.tsx            ('use client')
    ├── RucInput.tsx                    ('use client') feedback DV inline
    ├── RepresentativesList.tsx         ('use client')
    ├── RepresentativeDrawer.tsx        ('use client')
    ├── EmployerRegistrationForm.tsx    ('use client')
    ├── PayrollParametersTable.tsx      ('use client')
    ├── PayrollParameterDialog.tsx      ('use client') "Nueva vigencia"
    ├── LegalDocumentsTable.tsx         ('use client')
    ├── LegalDocumentDialog.tsx         ('use client')
    └── ModuleDisabledState.tsx         (RSC)
```

- `page.tsx` **sin** `'use client'`; pasa datos iniciales como props a hojas cliente.
- Mutaciones solo vía Server Actions; hojas cliente invocan y notifican con Toastify.
- Sin `<img>`, sin `console.log`, sin `any`, sin clases arbitrarias (`bg-[#…]`).
- `unstable_rethrow(error)` en todo `try/catch` de las actions que toquen navegación.
- Entrada de menú: añadir "Empresa" a la configuración (verificar RFC-006 dynamic-sidebar / permisos).

---

## 3. Contratos de Datos y Esquemas Zod

Entidades y DTOs en `@core/types/tenant-config.types.ts`. Esquemas Zod en `_schemas/`:

| Schema | Reglas clave |
| :--- | :--- |
| `CreateLegalProfileSchema` | `legalName` ≤200 req.; `taxId` regex `^\d{6,8}-\d$` + `.refine(isValidRucDv)`; `country` 2-3 chars default `PY`; opcionales vacíos → `undefined`. `UpdateLegalProfileSchema = CreateLegalProfileSchema.partial()` |
| `CreateLegalRepresentativeSchema` | `firstNames/lastNames` ≤100; `documentNumber` ≤50; email válido; `powerEndDate ≥ powerStartDate` (`.refine`) |
| `CreateEmployerRegistrationSchema` | Campos ≤50; `riskCategory` enum; al menos un campo requerido en UI |
| `CreatePayrollParameterSchema` | `value ≥ 0`; `effectiveDate ≥ hoy` (`.refine`); tasas IPS en rango 0-100 (a confirmar unidad: % vs fracción) |
| `CreateLegalDocumentSchema` / `UpdateLegalDocumentSchema` | `issueDate` obligatoria si `DECLARACION_RENTA_101`; `expiryDate` omitido para tipos locked / Form 101 |

Tipos de formulario: `z.infer` con sufijo `FormData`.

---

## 4. Server Actions y Hooks

### Server Actions (`_actions/`)

| Action | Endpoint | Notas |
| :--- | :--- | :--- |
| `getLegalProfile` | `GET /legal-profile` | 404 → `null` (modo crear) |
| `saveLegalProfile` | `POST` o `PUT /legal-profile` | Decide por existencia |
| `getRepresentatives` / `create` / `update` / `delete` | `/legal-representatives[/:id]` | `revalidatePath` |
| `getEmployerRegistration` / `saveEmployerRegistration` | `/employer-registrations` | 404 → `null` |
| `getPayrollParameters` | `GET /payroll-parameters` | Filtros `parameterType`, `dateFrom`, `dateTo`, `page`, `limit` |
| `getCurrentParameter` | `GET /payroll-parameters/current` | `tipo`, `asOf` |
| `createPayrollParameter` | `POST /payroll-parameters` | Sin update |
| `deletePayrollParameter` | `DELETE /payroll-parameters/:id` | Soft-delete; confirmar si se expone en UI |
| `getLegalDocuments` / `create` / `update` / `delete` | `/legal-documents[/:id]` | Mapear 422 locked |

Todas devuelven un tipo de resultado discriminado (`{ success: true; data } | { success: false; error }`), con mapeo de 400 (DV inválido / header), 403 (módulo), 404, 409 y 422. `getPayrollParameters` retorna `{ data, total, page, limit }` (shape plano).

### Hooks (`_hooks/`)

- `usePayrollParameters(filters)` — React Query con `placeholderData: keepPreviousData`, paginación + rango de fechas; `initialData` desde RSC.
- Resto de entidades: sin React Query (datos pequeños, refresco por `revalidatePath` / `router.refresh`).

---

## 5. Plan de Implementación Secuencial (Checklist por Capas)

### Capa 0 — Contratos
- [x] 0.1 Sincronizar Swagger → `src/@core/types/tenant-config.types.ts`
- [x] 0.2 Exportar en `src/@core/index.ts`
- [x] 0.3 Confirmar con backend los puntos de la sección 1 (confirmados 2026-10-05)
- [x] 0.4 Ajustar `tenant-config.types.ts` a naming inglés confirmado, fechas `string` y paginación plana `{ data, total, page, limit }`; verificar que `x-company-id` sea UUID
- 🚦 Gate: `npm run harness:typecheck` ✅

### Capa 1 — Tipos locales y utils puros
- [x] 1.1 `_lib/validate-ruc.ts` + `validate-ruc.spec.ts` (casos: `80123456-5` ok, `80123456-9` falla, formato inválido)
- [x] 1.2 `_lib/document-expiry.ts` + spec (límite exacto 30 días, `9999-12-31`, vencido)
- [x] 1.3 `_types/index.ts` (estado de resultados de actions, filtros)
- 🚦 Gate: `npm run harness:test:changed`, `npm run harness:typecheck` ✅

### Capa 2 — Esquemas Zod
- [x] 2.1 `_schemas/` con los 5 schemas + specs de refinamientos
- 🚦 Gate: `harness:test:changed`, `harness:audit` ✅

### Capa 3 — Server Actions
- [x] 3.1 Helper de fetch con `x-company-id` (reutilizar `lib/auth-headers.ts`)
- [x] 3.2 Actions de lectura (perfil, registro, representantes, documentos, parámetros)
- [x] 3.3 Actions de escritura (save/create/update/delete) con mapeo de errores 400/403/409/422
- [x] 3.4 Specs de actions (mock fetch)
- 🚦 Gate: `harness:test:changed`, `harness:lint:changed`, `harness:audit` ✅

### Capa 4 — Hooks
- [x] 4.1 `usePayrollParameters` con filtros y paginación + spec
- 🚦 Gate: `harness:typecheck`, `harness:test:changed` ✅

### Capa 5 — Componentes hoja
- [x] 5.1 `RucInput`, `LegalProfileForm`, `EmployerRegistrationForm`
- [x] 5.2 `RepresentativesList` + `RepresentativeDrawer`
- [x] 5.3 `PayrollParametersTable` + `PayrollParameterDialog`
- [x] 5.4 `LegalDocumentsTable` + `LegalDocumentDialog` + `ExpiryAlertBanner`
- [x] 5.5 `EmpresaTabs`, `ModuleDisabledState`
- 🚦 Gate: `harness:audit`, `harness:lint:changed` ✅

### Capa 6 — Página y navegación
- [ ] 6.1 `page.tsx` (RSC, `Promise.all`), `loading.tsx`, `error.tsx`
- [ ] 6.2 Entrada de menú / permisos
- 🚦 Gate: `npm run harness:verify`

### Capa 7 — Craft UI/UX
- [ ] 7.1 `/refine-component` / `interface-design`: jerarquía, estados vacíos, loading, error, badges, a11y
- 🚦 Gate: `npm run harness:verify`

### Capa 8 — Cierre
- [ ] 8.1 `npm run test:cov`
- [ ] 8.2 Veredicto Constitution Guardian (APROBADO / BLOQUEADO)
- [ ] 8.3 `graphify update .`

---

## 6. AI Harness Quality Gates

| Gate | Comando | Cuándo |
| :--- | :--- | :--- |
| Typecheck | `npm run harness:typecheck` | Cada capa |
| Audit AST | `npm run harness:audit` | Capas 2–7 |
| Tests impactados | `npm run harness:test:changed` | Capas 1–4 |
| Lint | `npm run harness:lint:changed` | Capas 3–7 |
| Puerta maestra | `npm run harness:verify` | Capas 6–8 |
| Cobertura | `npm run test:cov` | Cierre |

### Riesgos
- Divergencia PRD/RFC backend vs Swagger (naming) → mitigado: manda Swagger (inglés).
- Alias `registro-patronal` será deprecado → usar solo `employer-registrations`.
- `x-company-id` debe ser UUID; si `auth-headers.ts` envía otro valor, 400 en todos los endpoints.
- Unidad de tasas IPS (porcentaje vs fracción) sin definir.

### Fuera de alcance (Fase 2)
SIFEN/DNIT, sucursales, SIPAP, feriados, bonificación familiar, credenciales VUE.
