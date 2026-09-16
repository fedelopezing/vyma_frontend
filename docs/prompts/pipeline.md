# Pipeline de Desarrollo Orientado a Agentes (Vyma Frontend)

Este documento describe el ciclo de desarrollo completo para implementar nuevas funcionalidades en el proyecto Vyma Frontend. El pipeline garantiza la consistencia arquitectónica, previene errores comunes de Next.js 15 y asegura un estándar estético de nivel premium mediante el uso coordinado de workflows y agentes especializados.

---

## Esquema del Pipeline de Desarrollo

El siguiente diagrama visualiza el flujo secuencial de trabajo, detallando cómo se pasa de los requerimientos de producto (PRD) a una implementación final segura y aprobada para producción:

```mermaid
graph TD
    A[PRD + Contrato Backend] -->|Flujo 1: Sincronización| B(Tipos & Esquemas Zod @core)
    B -->|Flujo 2: Soluciones| C(RFC Técnico + Task Checklist)
    C -->|Flujo 3: Ejecutor Modular| D(Código Base Funcional)
    D -->|Flujo 4: Refactor Estético| E(Código Premium UI + Micro-animaciones)
    E -->|Flujo 5: Auditoría Hidratación| F(Código Seguro SSR/RSC)
    F -->|Flujo 6: Guardianía| G[Aprobación Final / PR Listo]
```

---

## Guía Paso a Paso con Workflows y Prompts

A continuación se detalla cómo operar en cada fase del pipeline, los agentes involucrados y los prompts recomendados para interactuar con ellos.

### Paso 1: Sincronización de Contratos (El "Bridge")

- **Workflow:** [sync-contracts.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/workflows/sync-contracts.md)
- **Agente:** Frontend Tech Lead (`frontend-tech-lead.md`)
- **Propósito:** Consumir el DTO, Swagger o esquema de base de datos del backend para generar interfaces TypeScript y esquemas Zod en el frontend. Esto evita la invención de propiedades y asegura autocompletado y validaciones reales en formularios.
- **Prompt de Ejemplo:**
  > "Por favor, ejecuta el workflow `sync-contracts.md` para el nuevo módulo de profesionales. Aquí tienes el DTO del backend en NestJS que define los datos para crear un profesional:
  >
  > ```typescript
  > export class CreateProfessionalDto {
  >   name: string;
  >   email: string;
  >   specialties: string[];
  >   phone?: string;
  > }
  > ```
  >
  > Genera los esquemas Zod (`CreateProfessionalSchema`) e infiere el tipo de formulario (`CreateProfessionalFormData`). Colócalos en `src/@core/types/professional.types.ts` y regístralos en el index de `@core`."

---

### Paso 2: Planificación y Redacción del RFC Técnico

- **Workflow:** [create-rfc.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/workflows/create-rfc.md)
- **Agente:** Frontend Tech Lead (`frontend-tech-lead.md`)
- **Propósito:** Definir la arquitectura de componentes (Server vs Client Components) y estructurar el **Sequential Implementation Plan** (un checklist de tareas atómicas agrupadas por capas de desarrollo).
- **Prompt de Ejemplo:**
  > "Ejecuta el workflow `create-rfc.md` para la funcionalidad 'Gestión de Profesionales'. El objetivo es que los administradores puedan listar, buscar y crear profesionales utilizando los tipos de datos que ya sincronizamos en el Paso 1. Hazme las preguntas preliminares de UI/UX y requerimientos antes de redactar el borrador final."

---

### Paso 3: Codificación Base (El Ejecutor Modular)

- **Workflow:** [ejecutor-modular.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/workflows/ejecutor-modular.md)
- **Agente:** Senior Frontend Developer (`frontend-developer.md`)
- **Propósito:** Implementar secuencialmente el código basándose en el plan y checklist definidos en el RFC aprobado. El desarrollo es incremental: tipos $\rightarrow$ peticiones API/acciones $\rightarrow$ maquetación UI cliente $\rightarrow$ hooks de React Query $\rightarrow$ ensamblaje final en Server Components de la ruta.
- **Prompt de Ejemplo:**
  > "Ejecuta el workflow `ejecutor-modular.md` utilizando el archivo `docs/RFCs/002-gestion-profesionales.md` aprobado. Extrae el plan secuencial de desarrollo y comienza a codificar la Capa 1 y la Capa 2 creando los archivos correspondientes dentro de `src/app/admin/configuraciones/profesionales/` usando la nomenclatura de carpetas privadas de la constitución."

---

### Paso 4: Auditoría de Hidratación y Límites de Cliente

- **Workflow:** [audit-hydration.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/workflows/audit-hydration.md)
- **Agente:** Frontend Tech Lead (`frontend-tech-lead.md`)
- **Propósito:** Chequear preventivamente los componentes del cliente en busca de fugas de APIs del navegador (`window`, `localStorage` en fase SSR), paso de props no serializables (`Date` crudos) o de-optimizaciones por falta de límites `<Suspense>` al usar hooks como `useSearchParams`.
- **Prompt de Ejemplo:**
  > "Actúa como auditor de performance y ejecuta el workflow `audit-hydration.md` sobre los componentes en `src/app/admin/configuraciones/profesionales/_components/ProfessionalForm.tsx` y `src/app/admin/configuraciones/profesionales/page.tsx`. Asegúrate de que no haya fugas de renderizado del lado del servidor."

---

### Paso 5: Guardianía de la Constitución (Verificación y Review Final)

- **Workflow:** [constitution-guardian.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/workflows/constitution-guardian.md)
- **Agente:** Frontend Tech Lead (`frontend-tech-lead.md`)
- **Propósito:** Realizar la inspección final del código antes de enviar un Pull Request. El guardián asegura que no existan tipos `any`, que la estructura de carpetas privadas sea correcta, que no se capturen los errores de navegación internos de Next.js y que se cumpla la estética visual premium (micro-animaciones, Tailwind e imágenes optimizadas).
- **Prompt de Ejemplo:**
  > "Por favor, ejecuta el workflow `constitution-guardian.md` para validar de forma integral el módulo de profesionales (`src/app/admin/configuraciones/profesionales/`). Revisa que cumpla al 100% con la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md) y emite tu veredicto final (APROBADO o BLOQUEADO)."
