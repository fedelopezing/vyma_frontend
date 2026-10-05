# Pipeline de Desarrollo y Ecosistema de Agentes de IA (Vyma Frontend)

Este documento detalla el ciclo de vida completo de una funcionalidad en el proyecto **Vyma Frontend** (desde los requerimientos y contratos hasta la entrega para Pull Request), estructurando las interacciones de los agentes de IA de forma secuencial y determinista.

El objetivo es maximizar la separación de responsabilidades, evitar la sobrecarga de contexto en los modelos y asegurar que todo código cumpla estrictamente con la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md) mediante el **AI Harness**.

---

## 🔄 El Ciclo de Vida E2E de una Funcionalidad

El ciclo de desarrollo consta de 5 fases secuenciales respaldadas por compuertas automatizadas:

```mermaid
flowchart TD
    A[Requerimiento: PRD + Contrato Backend] --> B["Fase 1: Diseño Técnico & RFC (Antigravity Sonnet)"]
    B -->|RFC Aprobado & Checklist de Capas| C["Fase 2: Construcción Modular & Tests (Antigravity Gemini)"]
    C -->|harness:test:changed por cada capa| D{Puerta Intermedia: Typecheck & Tests}
    D -->|✅ Aprobado| E["Fase 3: Craft UI / UX & Experiencia (Claude Sonnet / Gemini)\nSkill interface-design + develop-stich"]
    E -->|UI Premium & Estados Completos| F["Fase 4: Auditoría Final & Guardianía (Antigravity Sonnet)\nWorkflow /constitution-guardian"]
    F -->|npm run harness:verify --all| G[Listo para PR / Merge]
    D -->|❌ Rechazado| C
    F -->|❌ Hallazgos Bloqueantes| C

    subgraph "Rutas Alternativas"
        H["Tocar UN componente específico"] --> I["/refine-component (ui-ux-designer)"]
        I --> J["harness:test:changed ➔ harness:verify"]
        K["Bug en Producción / Dev"] --> L["fix-bug (Bug Hunter Specialist)"]
        L --> M["RCA ➔ Patch Atómico ➔ harness:test:changed"]
    end
```

> **🛡️ El Arnés de IA (AI Harness):**
> Todas las fases están respaldadas por comandos deterministas de ejecución ultrarrápida:
> - `npm run harness:audit`: Auditoría AST de la Constitución (200 ms).
> - `npm run harness:test:changed`: Tests específicos de archivos modificados (< 5 s) con Vitest.
> - `npm run harness:lint:changed`: Verificación de ESLint sobre el diff.
> - `npm run harness:typecheck`: Validación estricta de tipos de TypeScript (`tsc --noEmit`).
> - `npm run harness:verify`: Puerta maestra unificada de calidad (Gate).

---

## 🧭 Árbol de Decisión: ¿Qué flujo ejecutar?

| Escenario | Rol / Agente | Workflow o Comando |
| :--- | :--- | :--- |
| **Nueva funcionalidad completa** | Secuencia de roles | Seguir las Fases 1 a 4 del Pipeline completo |
| **Mejorar UI/UX de una pantalla o módulo** | `ui-ux-designer` | Ejecutar workflow `/improve-ui-ux` |
| **Ajustar o pulir solo UN componente existente** | `ui-ux-designer` | Ejecutar workflow `/refine-component` |
| **Incidencia o error de lógica / datos** | `fix-bug` | Ejecutar workflow de Bug Hunter con RCA |

---

## 🟢 Fase 1: Sincronización de Contratos y Diseño Técnico (RFC)
* **Modelo en Antigravity**: **Claude Sonnet** (Razonamiento profundo para arquitectura, límites RSC y casos borde)
* **Agente**: [Principal Architect & Tech Lead](file:///c:/Users/fedel/Next/vyma_frontend/.agents/rules/architect-tech-lead.md)
* **Skills / Workflows**: `sync-contracts` + `create-rfc`
* **Objetivo**: Ingerir los contratos DTO del backend (`@core/types`), aclarar dudas de UI/UX y redactar el RFC Técnico estructurado en `docs/RFCs/` con el Sequential Implementation Plan y compuertas del arnés por capa.

---

## 🟡 Fase 2: Construcción Modular Capa por Capa
* **Modelo en Antigravity**: **Gemini** (Generación rápida de código y bucle ultrarrápido con el arnés)
* **Agente**: [Expert Frontend Developer](file:///c:/Users/fedel/Next/vyma_frontend/.agents/rules/frontend-developer.md)
* **Skills / Workflows**: `develop-module`
* **Objetivo**: Implementar capa por capa en orden estricto de dependencias:
  1. `_types/index.ts`: Tipos TypeScript y esquemas Zod con sufijo `Schema`.
  2. `_actions/*.ts`: Server Actions (`"use server"`) para llamadas de mutación a APIs.
  3. `_hooks/use-*.ts`: Hooks de React Query para gestión de estado del cliente.
  4. `_components/*.tsx`: Componentes hoja de UI interactiva (`"use client"` si es necesario).
  5. `page.tsx` / `loading.tsx`: Server Components para data fetching y ensamblado.
  6. Pruebas unitarias `.spec.ts` con Vitest para validar lógica y hooks.
* **Gate de Capa**: Ejecutar `npm run harness:test:changed` al finalizar cada capa.

---

## 🎨 Fase 3: Craft UI / UX & Experiencia de Interfaz
* **Modelo en Antigravity**: **Claude Sonnet** (Dirección y jerarquía) + **Gemini** (Implementación)
* **Agente**: [UI/UX Designer](file:///c:/Users/fedel/Next/vyma_frontend/.agents/rules/ui-ux-designer.md)
* **Skill Principal**: [interface-design](file:///c:/Users/fedel/Next/vyma_frontend/.agents/skills/interface-design/SKILL.md)
* **Skills Complementarias**: `ui-styling` + [develop-stich](file:///c:/Users/fedel/Next/vyma_frontend/.agents/skills/develop-stich/SKILL.md) (si existe especificación en Google Stitch)
* **Workflow**: `/improve-ui-ux`
* **Objetivo**: Elevar la pantalla desde "funcional" hasta "estándar premium", garantizando:
  - Un punto focal claro por pantalla y tipografía con escala intencional.
  - Cobertura completa de estados: default, hover, active, focus, disabled, loading, empty y error.
  - Cero valores arbitrarios de Tailwind (`bg-[#...]`); uso exclusivo de tokens semánticos (`globals.css`).
  - Animaciones rápidas y suaves (`< 300ms`), usando transform y opacity.
  - Reutilización de primitivas de Shadcn antes de crear componentes desde cero ("Use What Exists").
  - Si existe mockup de Google Stitch, alinear variantes y paddings vía `develop-stich`.
* **Gate de Fase**: Ejecutar `npm run harness:verify` para asegurar que el diseño no rompió la arquitectura.

---

## 🔵 Fase 4: Auditoría de Calidad y Guardianía de la Constitución
* **Modelo en Antigravity**: **Claude Sonnet**
* **Agente**: [Constitution Guardian](file:///c:/Users/fedel/Next/vyma_frontend/.agents/rules/constitution-guardian.md)
* **Workflow**: `/constitution-guardian`
* **Objetivo**: Ejecutar la compuerta maestra `npm run harness:verify --all` e inspeccionar el código contra la CONSTITUTION.md. Emitir el reporte formal con veredicto **APROBADO** o **BLOQUEADO**.

---

## 🧩 Ruta Especial: Refinamiento de un Componente Específico
Cuando solo se requiere modificar, pulir o rediseñar un componente puntual:
* **Workflow**: `/refine-component`
* **Agente**: `ui-ux-designer`
* **Protocolo**:
  1. Identificar el componente y verificar que no se alteren sus props públicas ni directivas.
  2. Consultar `.interface-design/system.md` para mantener coherencia con el resto del sistema.
  3. Aplicar mejoras visuales (jerarquía, contraste, micro-interacciones, accesibilidad).
  4. Validar con `npm run harness:audit -- <ruta>` y `npm run harness:test:changed`.
  5. Cierre con `npm run harness:verify`.
