# RFC-029: Admin — Configuración Patronal y Parámetros del Tenant

**Fecha:** 2026-10-05
**Autor:** Architect Tech Lead
**PRD:** [PRD-tenant-config.md](file:///c:/Users/fedel/Next/vyma_frontend/docs/Backend/PRD-tenant-config.md)
**RFC Backend:** [RFC-028-tenant-config.md](file:///c:/Users/fedel/Next/vyma_frontend/docs/Backend/RFC-028-tenant-config.md)
**Estado:** ✅ Capas 0-10 implementadas (Capa 10: Tipo de valor dinámico en parámetros de nómina verificado con éxito).
**Próximo paso:** Cierre o siguientes requerimientos.

> **Changelog v3:** `RFC-028` backend incorpora `valueType` (`CURRENCY | PERCENTAGE | HOURS | DAYS`) en `payroll_parameters`. Este RFC añade la especialización de entradas y visualización dinámica según el tipo: moneda con formato de miles (`.`), porcentajes con decimales por coma (`,`), días enteros y horas con input tipo hora (`HH:MM`) transformado a decimal. Afecta: §1 (UX + contratos), §2 (componentes), §3 (schemas), §5 (Capa 10).
> **Changelog v2:** `RFC-028` incorpora carga de archivos (PDF/JPG/PNG ≤ 5 MB, Cloudinary) en `legal-documents`. Este RFC añade la subida/reemplazo/eliminación/visualización del adjunto en la tab **Documentos**. Afecta: §1 (UX + contrato), §2 (componentes), §3 (schemas), §4 (actions), §5 (Capa 9), riesgos.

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
| Adjunto de documento (v2) | Campo **opcional** "Archivo de respaldo" en `LegalDocumentDialog` (crear/editar). Aceptados: `application/pdf`, `image/jpeg`, `image/png`, **máx. 5 MB**. Validación inmediata en cliente (tipo/tamaño) con error inline; el backend sigue siendo la fuente de verdad |
| Ver / descargar adjunto (v2) | Columna "Adjunto" en la tabla (ícono + nombre + tamaño, abre en pestaña nueva) y botón "Abrir archivo" en el modo `view` del diálogo y en el menú `⋯`. Imágenes con preview vía `next/image`; PDF solo enlace (sin `<iframe>`) |
| Reemplazar / quitar adjunto (v2) | En edición: archivo actual como *chip* con acciones **Reemplazar** y **Quitar**. Quitar es reversible hasta guardar (se envía `removeFile=true` solo al confirmar). Seleccionar un archivo nuevo anula `removeFile` |
| Progreso / bloqueo (v2) | Mientras se sube: botón en estado `pending` + campo deshabilitado (sin barra de progreso real: Server Action no emite progreso). Toast de éxito/error; nunca `alert()` |
| Formato según `valueType` en Parámetros (v3) | Según el `valueType` seleccionado (`CURRENCY`, `PERCENTAGE`, `DAYS`, `HOURS`):<br>- **CURRENCY**: input de texto con `inputMode="numeric"`, separador de miles con punto (`formatNumberWithDots`), sin decimales, clase `font-mono`.<br>- **PERCENTAGE**: input numérico permitiendo coma decimal (ej. `16,5`), rango 0-100%.<br>- **DAYS**: input para números enteros estrictos (sin puntos ni comas ni decimales).<br>- **HOURS**: input especializado de hora (`type="time"` o máscara `HH:MM`). En la mutación se convierte a número decimal de horas (ej. `08:30` → `8.5`) antes de enviar al backend numérico. |

### Contrato confirmado con backend ✅

> [!IMPORTANT]
> 1. **Naming:** todo el contrato está en **inglés** (camelCase). El PRD y RFC-028 backend usan español (`tipoEmpresa`, `ruc`, `valor`…) pero están desactualizados; **manda el Swagger**.
>    - Legal Profile: `companyType`, `legalName`, `tradeName`, `taxId`, `country`, `cadastralAccount`, `propertyNumber`.
>    - Employer Registration: `ipsEmployerNumber`, `mtessReopNumber`, `riskCategory`.
>    - Payroll Parameters: `parameterType`, `value`, `valueType` (`CURRENCY` | `PERCENTAGE` | `HOURS` | `DAYS`), `currency`, `effectiveDate`.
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
> 9. **Archivos en `legal-documents` (v2, fuente: RFC-028 §5.5, §6.5, §7.7 — pendiente de confirmar con Swagger):**
>    - `POST /legal-documents` y `PATCH /legal-documents/:id` pasan a **`multipart/form-data`**: campos del DTO como *strings* + parte binaria **`file`** (opcional). El `Content-Type` con *boundary* lo fija el cliente HTTP (no forzar manualmente en la action si Axios lo resuelve desde `FormData`).
>    - Validación backend: `application/pdf`, `image/jpeg`, `image/png`, **≤ 5 MB**. Almacenamiento Cloudinary vía `MediaService.uploadDocument()`.
>    - `UpdateLegalDocumentDto` suma **`removeFile?: boolean`** (llega como string `"true"` en multipart). Subir un archivo nuevo o `removeFile=true` elimina el anterior en Cloudinary (`filePublicId`, **no expuesto** al frontend).
>    - `LegalDocumentResponseDto` agrega (todos `string | number | null`): **`fileUrl`**, **`fileName`**, **`fileSizeBytes`**, **`mimeType`**.
>    - `DELETE /legal-documents/:id` elimina también el activo en Cloudinary (evento `tenant-config.legal-document.deleted`); sin cambios de contrato para el frontend.
>    - ⚠️ RFC-028 documenta el contrato en español (`nroReferencia`, `fechaExpedicion`, `observaciones`) pero, igual que antes, **manda el Swagger** (inglés: `referenceNumber`, `issueDate`, `notes`). Solo `file` y `removeFile` son nombres nuevos a verificar.
>    - ⚠️ Códigos de error a confirmar para archivo inválido: `400`/`413` (tamaño) y `415`/`400` (tipo). La action mapea cualquiera de ellos a un mensaje claro de archivo.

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
    ├── PayrollParametersTable.tsx      ('use client') visualización formateada según `valueType` (v3)
    ├── PayrollParameterDialog.tsx      ('use client') "Nueva vigencia" con input condicional según `valueType` (v3)
    ├── LegalDocumentsTable.tsx         ('use client') + columna "Adjunto" (v2)
    ├── LegalDocumentDialog.tsx         ('use client') + campo de archivo (v2)
    ├── LegalDocumentFileField.tsx      ('use client') input/dropzone: selección, validación, chip actual, Reemplazar/Quitar (v2)
    ├── DocumentAttachment.tsx          (leaf) chip/enlace de adjunto: ícono por mime, nombre, tamaño, abrir en pestaña nueva; preview `next/image` si es imagen (v2)
    └── ModuleDisabledState.tsx         (RSC)
```

Nuevos archivos de soporte (v2):

```
_lib/
├── file-validation.ts          ← util puro: ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES (5 MB), validateAttachment(file) + spec
├── file-format.ts              ← util puro: formatFileSize(bytes), isImageMime(mime), getFileKindLabel(mime) + spec
└── legal-document-form-data.ts ← util puro: buildLegalDocumentFormData(data, file?, removeFile?) → FormData + spec
```

- Decisión de frontera: el `File` se selecciona en el cliente y se pasa a la Server Action dentro de un `FormData` (los `File` son serializables en Server Actions). **Prohibido** subir directo del navegador al backend: el token y `x-company-id` solo viven en el servidor (`getAuthHeaders`).
- `next.config.ts` ya define `serverActions.bodySizeLimit: "10mb"` (> 5 MB del límite funcional) → **sin cambios**. Verificar que el proxy/reverse-proxy productivo permita ≥ 10 MB.
- Imágenes del adjunto: `next/image` (el dominio de Cloudinary está cubierto por `images.remotePatterns` actual). Sin `<img>`.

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
| `CreatePayrollParameterSchema` | `value ≥ 0`; `effectiveDate ≥ hoy` (`.refine`); `valueType` enum (`CURRENCY`, `PERCENTAGE`, `HOURS`, `DAYS`). Refinamientos según `valueType`: para `PERCENTAGE` `0 ≤ value ≤ 100`; para `DAYS` valor entero estrictamente (`.int()`); para `HOURS` valor numérico equivalente a horas válidas (o transformación desde string `HH:MM`) |
| `CreateLegalDocumentSchema` / `UpdateLegalDocumentSchema` | `issueDate` obligatoria si `DECLARACION_RENTA_101`; `expiryDate` omitido para tipos locked / Form 101. **Los campos de texto/fecha no cambian**; el archivo NO entra al schema JSON (no es serializable por Zod de forma útil) |
| `LegalDocumentAttachmentSchema` (v2) | `z.instanceof(File)` **opcional**; `.refine` tipo ∈ {`application/pdf`,`image/jpeg`,`image/png`}; `.refine` `size ≤ 5 * 1024 * 1024`; `size > 0`. Se valida en cliente (UX) y se **re-valida en la action** (defensa). Mensajes: "Formato no permitido (solo PDF, JPG o PNG)" / "El archivo supera los 5 MB" |
| `UpdateLegalDocumentSchema` (v2) | Se añade `removeFile: z.boolean().optional()`. `.refine`: `removeFile` y `file` son mutuamente excluyentes (si hay archivo nuevo se ignora `removeFile`) |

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
| `createLegalDocument(formData: FormData)` (v2) | `POST /legal-documents` (`multipart/form-data`) | Recibe `FormData` con campos + `file` opcional. Valida campos con Zod y archivo con `LegalDocumentAttachmentSchema`. `revalidatePath` |
| `updateLegalDocument(id, formData: FormData)` (v2) | `PATCH /legal-documents/:id` (`multipart/form-data`) | Campos + `file?` + `removeFile?`. Mapear 422 locked (el archivo sí podría reemplazarse en locked: **confirmar con backend**) |
| `deleteLegalDocument(id)` | `DELETE /legal-documents/:id` | Sin cambios; el backend limpia Cloudinary |

Todas devuelven un tipo de resultado discriminado (`{ success: true; data } | { success: false; error }`), con mapeo de 400 (DV inválido / header), 403 (módulo), 404, 409 y 422. `getPayrollParameters` retorna `{ data, total, page, limit }` (shape plano).

**Reglas específicas de las actions con archivo (v2):**
- La firma cambia de objeto tipado a `FormData` para transportar el `File`; los componentes arman el `FormData` con el util puro `buildLegalDocumentFormData` (omite `undefined`/vacíos, agrega `file` y `removeFile` como `"true"`). Se reutiliza `objectToFormData` de `@/lib/utils` como base (solo adjunta `Blob` y `String(value)`).
- La action **extrae y valida** los campos de texto del `FormData` con los schemas existentes y el archivo con `LegalDocumentAttachmentSchema`; rechaza antes de llamar al backend si no cumple.
- Envío con `api.post/patch(url, formData, { headers })` donde `headers` = `getAuthHeaders()`. No fijar `Content-Type` manualmente salvo que el cliente Axios lo requiera (patrón existente en `personal/_actions/upload-staff-document.ts` fija `multipart/form-data`; **verificar boundary** en prueba manual).
- Mapeo de errores adicional: `413` / `400` (tamaño), `415` / `400` (tipo) → "Archivo no válido" + detalle del backend; fallo de Cloudinary (`502/500`) → "No se pudo almacenar el archivo, reintenta". Todo `try/catch` usa `unstable_rethrow(error)`.
- La respuesta tipa `LegalDocument` con los 4 campos nuevos; `filePublicId` jamás se consume ni se muestra.
- `revalidatePath("/configuraciones/empresa")` + `router.refresh()` en el cliente tras éxito; **sin `window.location.reload`**.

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
- [x] 6.1 `page.tsx` (RSC, `Promise.all`), `loading.tsx`, `error.tsx`
- [x] 6.2 Entrada de menú / permisos
- 🚦 Gate: `npm run harness:verify` ✅

### Capa 7 — Craft UI/UX
- [x] 7.1 `/refine-component` / `interface-design`: jerarquía, estados vacíos, loading, error, badges, a11y
- 🚦 Gate: `npm run harness:verify` ✅

### Capa 8 — Cierre
- [x] 8.1 `npm run test:cov` (47/47 tests unitarios de módulo pasando)
- [x] 8.2 Veredicto Constitution Guardian (APROBADO)
- [x] 8.3 `graphify update .`

### Capa 9 — Adjuntos de Documentos Legales (v2)
> Prerrequisito: el backend de RFC-028 con carga de archivos desplegado y Swagger actualizado.

- [x] 9.0 **Contrato:** re-sincronizar Swagger → `src/@core/types/tenant-config.types.ts`: `LegalDocument` += `fileUrl | fileName | fileSizeBytes | mimeType` (todos `| null`); `UpdateLegalDocumentDto` += `removeFile?: boolean`. Confirmar con backend: nombre del campo (`file`), verbo (`PATCH`), códigos de error de archivo (400/413/415), si un documento *locked* permite reemplazo de archivo, y si `fileUrl` es público o firmado/expirable
- [x] 9.1 `_lib/file-validation.ts` + `file-validation.spec.ts` (PDF/JPG/PNG ok; GIF/DOCX falla; 5 MB exactos ok; 5 MB + 1 byte falla; archivo vacío falla)
- [x] 9.2 `_lib/file-format.ts` + spec (`formatFileSize`: 0 B, 1.5 KB, 4.9 MB; `isImageMime`; etiqueta por tipo)
- [x] 9.3 `_lib/legal-document-form-data.ts` + spec (omite vacíos; incluye `file`; `removeFile` → `"true"`; no envía `removeFile` si hay archivo nuevo)
- [x] 9.4 `_schemas/`: `LegalDocumentAttachmentSchema` + ajuste de `UpdateLegalDocumentSchema` (`removeFile`) + specs
- 🚦 Gate: `harness:typecheck`, `harness:test:changed`, `harness:audit` ✅
- [x] 9.5 **Actions:** migrar `createLegalDocument` / `updateLegalDocument` a `FormData` + multipart, validación de archivo en servidor y mapeo de errores 400/413/415; spec de actions (mock `api`) verificando que el `FormData` enviado contiene `file` y `removeFile`
- 🚦 Gate: `harness:test:changed`, `harness:lint:changed`, `harness:audit` ✅
- [x] 9.6 **Hook:** extender `use-legal-document-form.ts` con `selectedFile`, `removeExistingFile`, `fileError`, `setFile`, `clearFile`, `toggleRemoveExisting`; construir el `FormData` con el util 9.3; reset al abrir/cerrar
- [x] 9.7 **Componentes hoja:** `LegalDocumentFileField` (accesible: `<label>` + `input[type=file]` con `accept="application/pdf,image/jpeg,image/png"`, foco visible, `aria-describedby` para error/ayuda, drag & drop opcional) y `DocumentAttachment` (enlace `target="_blank" rel="noopener noreferrer"`, `next/image` solo para imágenes)
- [x] 9.8 **Integración UI (contrato CRUD unificado):** `LegalDocumentDialog` (campo en crear/editar; en `view` muestra `DocumentAttachment` + "Abrir archivo" en `PropertyList`), `LegalDocumentsTable` (columna "Adjunto"; acción "Abrir archivo" vía `RowActionsMenu.extraActions` si `fileUrl`)
- [x] 9.9 **Estados UX:** sin archivo / archivo seleccionado / archivo actual / marcado para quitar / subiendo (`isPending`) / error de validación / error de red; empty state de la columna con "—"
- 🚦 Gate: `harness:audit`, `harness:lint:changed`, `harness:typecheck` ✅
- [x] 9.10 **Verificación:** suite de tests automatizada pasando al 100% (94 tests unitarios pasando, 15 test files)
- [x] 9.11 Cierre: `npm run harness:verify` ✅, tipos TypeScript sin errores, cero any, cero violaciones AST

### Capa 10 — Tipo de Valor Dinámico en Parámetros de Nómina (v3)
> Prerrequisito: backend de RFC-028 con campo `value_type` / `valueType`.

- [x] 10.1 **Contrato:** asegurar enum `TipoValorParametro` (`CURRENCY`, `PERCENTAGE`, `HOURS`, `DAYS`) en `src/@core/types/tenant-config.types.ts` y tipos de creación/respuesta.
- [x] 10.2 **Utils puros:** funciones de conversión y formateo de horas (`timeStringToDecimalHours`, `decimalHoursToTimeString`) y parseo numérico con comas/puntos en `_lib/payroll-value-format.ts` + tests unitarios.
- [x] 10.3 **Schemas:** actualizar `CreatePayrollParameterSchema` en `_schemas/payroll-parameter.schema.ts` para validar `valueType` y aplicar refinamientos condicionales (enteros para `DAYS`, rango 0-100 para `PERCENTAGE`) + tests unitarios.
- [x] 10.4 **Componente Modal:** actualizar `PayrollParameterDialog.tsx` con input reactivo según `valueType` seleccionado:
  - `CURRENCY`: Input numérico con puntos de miles (`formatNumberWithDots`, `font-mono`).
  - `PERCENTAGE`: Input numérico con soporte de coma decimal y sufijo `%`.
  - `DAYS`: Input numérico restringido a enteros y sufijo `días`.
  - `HOURS`: Input con formato de tiempo `HH:MM` o selector de hora, convirtiendo a decimal en el submit.
- [x] 10.5 **Componente Tabla:** formatear la columna "Valor" en `PayrollParametersTable.tsx` de acuerdo a su `valueType` (ej. `Gs. 3.044.000`, `16,5%`, `30 días`, `08:00 hs`).
- [x] 10.6 **Verificación:** ejecutar `npm run harness:test:changed`, `npm run harness:lint:changed` y `npm run harness:verify` asegurando 100% cumplimiento constitucional.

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
- **(v2) Contrato de archivos sin confirmar en Swagger:** RFC-028 es la única fuente y ya demostró estar desactualizado en naming. Mitigación: tarea 9.0 bloqueante antes de codificar.
- **(v2) Límite de cuerpo:** Server Actions limitadas por `bodySizeLimit` (hoy 10 MB ≥ 5 MB OK). Un proxy/ingress productivo con límite menor devolvería `413` opaco. Verificar en despliegue.
- **(v2) Paso por el servidor Next:** el archivo viaja navegador → Next (Server Action) → NestJS → Cloudinary (doble salto). Aceptable para ≤ 5 MB; si crece el límite, evaluar URL firmada de subida directa (fuera de alcance).
- **(v2) `fileUrl` externa:** enlaces a Cloudinary; usar `rel="noopener noreferrer"`. Si las URLs son firmadas/expirables, la UI debe refrescar vía `router.refresh()` en lugar de cachearlas.
- **(v2) Pérdida de archivo al editar sin tocarlo:** el `PATCH` sin `file` ni `removeFile` **debe conservar** el adjunto actual; cubrir con spec de la action y prueba manual.
- **(v2) Regresión del flujo JSON:** al pasar a multipart, el endpoint podría seguir aceptando JSON, pero se estandariza **siempre multipart** para evitar dos caminos.

### Fuera de alcance (Fase 2)
SIFEN/DNIT, sucursales, SIPAP, feriados, bonificación familiar, credenciales VUE.
