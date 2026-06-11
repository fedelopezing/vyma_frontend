---
description: Flujo de Trabajo para consumir el Swagger, Prisma Schema o DTOs del Backend y generar tipos TypeScript y esquemas Zod en el Frontend
---

# Workflow: Sincronización de Contratos (El "Bridge" Backend-Frontend)

Este flujo de trabajo utiliza las directrices del agente **Principal Software Architect & Frontend Tech Lead** ([frontend-tech-lead.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/rules/frontend-tech-lead.md)) para sincronizar los contratos de datos del backend (`vyma_backend`) con el frontend (`vyma_frontend`). Su principal objetivo es evitar que la IA o los desarrolladores asuman propiedades JSON falsas o inexistentes, garantizando que el autocompletado y las validaciones de formularios con React Hook Form sean 100% reales respecto a la base de datos y la API.

---

## Fase 1: Recolección del Contrato del Backend

Antes de iniciar la redacción del RFC o la codificación del módulo, el Tech Lead debe tener acceso al contrato real del backend.

### Opciones para suministrar el contrato:
1. **Endpoint de Swagger local (Recomendado):** Si el servidor del backend (NestJS) está corriendo localmente, se le puede suministrar la URL del Swagger JSON (generalmente `http://localhost:3100/api/docs-json` o `http://localhost:3100/api/docs`).
2. **Esquema de Base de Datos:** Archivos del backend como esquemas de Prisma (`schema.prisma`) o entidades de TypeORM / DataSource.
3. **DTOs del Backend:** Archivos TypeScript/JavaScript de los Data Transfer Objects (DTO) del backend (ej. `create-news.dto.ts` en NestJS).

**Instrucción al Agente Tech Lead:**
> "Necesito sincronizar el contrato para el endpoint `[Ruta del endpoint, ej. /api/v1/services]` de la API. Aquí tienes el contrato del backend: `[Pega el JSON de Swagger, la URL del Swagger JSON local, el esquema de Prisma o la ruta del archivo DTO del backend]`. Genera los tipos de TypeScript y los esquemas de Zod correspondientes."

---

## Fase 2: Generación y Validación de Esquemas Zod y Tipos

El Tech Lead procesará el contrato del backend y generará las definiciones en el frontend bajo estándares estrictos de la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md):

1. **Esquemas Zod:**
   - Deben llevar el sufijo `Schema` (ej. `ServiceSchema`, `CreateServiceSchema`).
   - Deben validar de forma estricta los tipos de datos (strings, números, formatos de email, requeridos, longitudes mínimas).
2. **Tipos de TypeScript:**
   - Deben inferirse directamente del esquema de Zod cuando sea posible usando `z.infer<typeof ...>`.
   - Deben llevar el sufijo `FormData` para esquemas de formularios (ej. `CreateServiceFormData`) o `Type` / directamente el nombre del dominio para entidades (ej. `Service`).
3. **Manejo de Fechas y Nulos:**
   - Traducir correctamente campos de fecha (ISO strings) y asegurar el manejo de campos opcionales (`.optional()` o `.nullable()`).

---

## Fase 3: Exportación en el Frontend

Dependiendo del ámbito de la funcionalidad, el Tech Lead creará o modificará los archivos en las siguientes rutas del frontend:

### Caso A: Tipos Globales del Negocio
Si los tipos se comparten en múltiples módulos, se escriben en el Core:
- **Ruta:** `src/@core/types/[dominio].types.ts` (ej. `src/@core/types/services.types.ts`).
- **Paso Obligatorio:** Agregar las exportaciones correspondientes en `src/@core/index.ts` para que estén disponibles de forma global.

### Caso B: Tipos Locales del Módulo
Si son tipos específicos para una sola pantalla o formulario del módulo:
- **Ruta:** Carpeta privada `_types/` del módulo en `src/app/` (ej. `src/app/admin/configuraciones/servicios/_types/index.ts`).

---

## Fase 4: Confirmación y Handoff al Developer

Una vez generados los archivos, el Tech Lead confirmará al desarrollador humano:
1. **Ruta exacta** de los archivos de tipos y esquemas creados (con enlaces clicables).
2. **Estructura exacta** del esquema y tipo generado para que el desarrollador pueda usarlo de inmediato en formularios (`useForm<CreateServiceFormData>({ resolver: zodResolver(CreateServiceSchema) })`) u hooks de React Query.
