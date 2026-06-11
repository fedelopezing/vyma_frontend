---
description: Flujo de Trabajo para la Redacción de RFCs Técnicos de Frontend basados en la Constitución
---

# Workflow: Generación de RFC Técnico de Frontend con Tech Lead

Este flujo de trabajo utiliza las reglas del agente **Principal Software Architect & Frontend Tech Lead** ([frontend-tech-lead.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/rules/frontend-tech-lead.md)) para guiar la creación de propuestas técnicas y de arquitectura (RFCs) alineadas de manera estricta con la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md) del proyecto.

---

## Fase 1: Kickoff e Ingesta de Requerimientos (PRD)

El ciclo comienza cuando hay nuevos requerimientos o un documento de producto (PRD).

1. **Entrada:** El desarrollador o equipo de producto proporciona los requerimientos de la funcionalidad.
2. **Instrucción al Agente Tech Lead:**
   > "Aquí tienes el PRD/requerimientos para la funcionalidad `[Nombre de la Funcionalidad]`. Léelo y, antes de proponer nada, hazme las preguntas necesarias para aclarar flujos de UI/UX, estados de carga (loading), manejo de errores y validaciones requeridas."
3. **Comportamiento del Agente:** El Tech Lead analiza los requisitos y responde haciendo preguntas enfocadas estrictamente al frontend y a la integración con el backend.

---

## Fase 2: Q&A y Alineación

Se resuelven las dudas de producto y técnicas para estructurar el desarrollo.

1. **Acción del Usuario:** Responde a las preguntas del Tech Lead.
2. **Instrucción al Agente Tech Lead:**
   > "He respondido tus preguntas en el mensaje anterior. Procede a generar el RFC Técnico siguiendo estrictamente el formato de salida y alineado con la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md)."

---

## Fase 3: Redacción del RFC Técnico Estricto

El agente Tech Lead redactará el RFC en el formato oficial detallado en la Sección 4 de sus reglas, integrando siempre las directrices de la Constitución (Server Components, módulos privados, interceptores Axios, manejo seguro de redirecciones, etc.).

El documento final debe tener la siguiente estructura exacta:

```markdown
# RFC: [Nombre de la Funcionalidad] (RFC-XXX)

## 1. Architectural Proposal
- **Justification:** [Por qué se elige determinado patrón de componentes, RSC vs Client Component, etc.]
- **Flow Diagram:** [Diagrama en Mermaid.js que visualice el árbol de componentes o flujo de usuario en frontend]

## 2. Component Design & State
- **Hierarchy:** [Árbol de componentes propuesto detallando props y si son `'use client'` o RSC]
- **State Management:** [Hooks de React Query, estados locales de react o uso de contextos]

## 3. API Contracts & Types
- **Endpoints:** [Endpoints de la API que se van a consumir, métodos HTTP y parámetros]
- **Interfaces/Types:** [Estructuras TypeScript y esquemas de validación Zod exactos para inputs y payloads]

## 4. UX/UI & Performance Considerations
- [Estrategias para pantallas de carga, estados de error, prevención de hydration errors y optimización de imágenes/animaciones]

## 5. Sequential Implementation Plan
- [Lista ordenada de tareas atómicas y secuenciales para el desarrollador, separada por capas]
```

### El Plan de Implementación Secuencial (Checklist Atómico) debe desglosarse en:
- **[ ] Capa 1: Contratos y Types:** Definición de esquemas Zod e interfaces TypeScript en `src/@core/types/` o `_types/`.
- **[ ] Capa 2: Peticiones y Acciones:** Creación de peticiones Axios en `src/@core/actions/` y Server Actions en `_actions/`.
- **[ ] Capa 3: UI Primitivas / Componentes Hoja:** Creación de componentes cliente e interactivos en `_components/`.
- **[ ] Capa 4: Custom Hooks / Integración:** Desarrollo de hooks de React Query en `src/hooks/` o `_hooks/`.
- **[ ] Capa 5: Ensamblaje y Ruteo:** Unión de componentes en las vistas principales (`page.tsx`, `layout.tsx`, `error.tsx`).

---

## Fase 4: Revisión del RFC por el Equipo

1. El equipo o el desarrollador revisan la propuesta técnica del RFC.
2. Si es necesario ajustar el diseño de componentes, el fetching de datos o el checklist, se le indica al agente Tech Lead:
   > "Ajusta la sección `[X]` del RFC para usar `[cambio propuesto]` en lugar de la propuesta inicial."
3. El agente actualiza la sección y proporciona el RFC definitivo.

---

## Fase 5: Guardado del RFC y Handoff al Developer

Una vez aprobado el RFC:

1. El archivo se debe almacenar en la carpeta de documentación del repositorio: `docs/RFCs/XXX-[nombre-del-modulo].md` de manera secuencial (ejemplo: `docs/RFCs/002-gestion-usuarios.md`).
2. El desarrollador o el agente Senior Frontend Developer ([frontend-developer.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/rules/frontend-developer.md)) toma la sección **5. Sequential Implementation Plan** del RFC y comienza la codificación secuencial siguiendo el checklist paso a paso.
