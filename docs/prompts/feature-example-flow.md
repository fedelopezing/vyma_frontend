# 🚀 Flujo de Ejemplo: Nueva Feature Completa vs Refinamiento de Componente

Este documento sirve como referencia práctica para el equipo y los agentes de IA, detallando paso a paso dos flujos reales de trabajo dentro del proyecto Vyma Frontend.

---

## 🌟 Escenario A: Implementar una Nueva Feature Completa (E2E)

Imaginemos que vamos a implementar el módulo **"Notas de Clientes"** (`src/app/(admin)/clientes/[id]/notas/`).

### Paso 1: Sincronización de Contratos (Gemini)
El desarrollador o agente sincroniza el DTO del backend:
> **Prompt:** *"Por favor, ejecuta el workflow `sync-contracts` para el nuevo endpoint de Notas de Clientes. Aquí tienes el DTO de NestJS: `CreateClientNoteDto { title: string; note: string; priority: NotePriority; }`. Genera el esquema Zod `CreateClientNoteSchema` y el tipo `CreateClientNoteFormData` en `src/@core/types/client-notes.types.ts` y expórtalo en el index de `@core`."*
* **Gate:** `npm run harness:typecheck`

---

### Paso 2: Diseño Técnico y RFC (Claude Sonnet)
El arquitecto aclara dudas y define la estructura de componentes:
> **Prompt:** *"Actúa como `architect-tech-lead`. Lee el PRD en `docs/PRDs/PRD-notas-clientes.md` y los tipos generados. Hazme preguntas de clarificación sobre la interfaz y luego genera el borrador del RFC en `docs/RFCs/RFC-024-notas-clientes.md` con el checklist secuencial de capas."*
* **Gate:** RFC aprobado por el usuario.

---

### Paso 3: Construcción Modular Capa por Capa (Gemini)
El desarrollador implementa secuencialmente:
> **Prompt:** *"Actúa como `frontend-developer`. Basado en el RFC-024, implementa la Capa 1 (`src/app/(admin)/clientes/[id]/notas/_types/index.ts`) y la Capa 2 (Server Actions en `_actions/create-note.ts` y `_actions/get-notes.ts`). Ejecuta `npm run harness:test:changed` al terminar."*

Luego:
> **Prompt:** *"Ahora implementa la Capa 3 (`_hooks/use-client-notes.ts`), la Capa 4 (`_components/ClientNoteForm.tsx`, `_components/ClientNoteCard.tsx`) y la Capa 5 (`page.tsx` como Server Component con `loading.tsx`)."*
* **Gate de Capa:** `npm run harness:test:changed`

---

### Paso 4: Pruebas Unitarias (Gemini)
> **Prompt:** *"Crea el archivo `src/app/(admin)/clientes/[id]/notas/_hooks/__tests__/use-client-notes.spec.ts` probando los escenarios de mutación exitosa y error con Vitest."*
* **Gate:** `npm run test:cov`

---

### Paso 5: Craft UI / UX & Experiencia de Interfaz (Claude Sonnet / Gemini)
El diseñador pule la experiencia:
> **Prompt:** *"Ejecuta el workflow `/improve-ui-ux` sobre `src/app/(admin)/clientes/[id]/notas/`. Actúa como `ui-ux-designer`. Revisa que la tarjeta de nota tenga buen contraste, estados de hover elegantes, soporte para dark mode y cero clases CSS arbitrarias. Aplica el skill `interface-design`."*
* **Gate:** `npm run harness:verify`

---

### Paso 6: Auditoría de Constitución y Cierre (Claude Sonnet)
El guardián aprueba la entrega:
> **Prompt:** *"Actúa como `constitution-guardian` y corre el workflow `/constitution-guardian` sobre `src/app/(admin)/clientes/[id]/notas/`. Corre `npm run harness:verify -- --all` y emite el reporte final."*
* **Resultado:** **APROBADO ✅** ➔ Listo para crear Pull Request.

---

## 🎯 Escenario B: Tocar Únicamente un Componente Específico

Imaginemos que solo queremos embellecer o ajustar la tabla de reservas en `src/app/(admin)/reservas/_components/ReservationsTable.tsx`.

### Paso 1: Definir Objetivo y Alcance
No necesitamos abrir todo el pipeline ni rehacer Server Components o tipos. Simplemente invocamos el workflow quirúrgico:
> **Prompt:** *"Ejecuta el workflow `/refine-component` sobre `src/app/(admin)/reservas/_components/ReservationsTable.tsx`.
>
> **Objetivo:**
> 1. Añadir estados vacíos (`empty state`) más expresivos con icono cuando no haya filas.
> 2. Mejorar el contraste de las filas alternadas y agregar micro-animación en hover (`transition-all duration-200`).
> 3. Asegurar que las cifras de montos usen `font-mono tabular-nums`.
>
> Recuerda no alterar las props públicas ni la lógica de paginación."*

### Paso 2: Ejecución Quirúrgica
El agente `ui-ux-designer`:
1. Lee `ReservationsTable.tsx` y sus imports.
2. Consulta `.interface-design/system.md`.
3. Aplica los estilos y estados solicitados utilizando tokens de Shadcn.
4. Ejecuta:
   ```bash
   npx ts-node scripts/harness/constitution-audit.ts src/app/(admin)/reservas/_components/ReservationsTable.tsx
   npm run harness:test:changed
   npm run harness:verify
   ```
5. Muestra el reporte conciso de cambios aplicados.

---

## 🛠️ Resumen Visual de Selección de Flujo

```mermaid
flowchart LR
    Solicitud[Necesidad en el Frontend] --> Pregunta{¿Qué tipo de cambio es?}
    Pregunta -->|Feature o Módulo Nuevo| E2E[Escenario A: Pipeline Completo 6 Pasos]
    Pregunta -->|Ajuste estético de una pantalla| Pantalla["Workflow /improve-ui-ux"]
    Pregunta -->|Modificar solo 1 componente| Quirurgico[Escenario B: Workflow /refine-component]
    Pregunta -->|Bug o error en consola| BugFix["Rol fix-bug (RCA + Patch + Spec)"]
```
