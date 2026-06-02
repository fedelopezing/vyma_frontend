---
description: Perform a rigorous, automated, and manual inspection of the codebase to ensure architectural integrity, adherence to formatting, and the identification of bad practices or deviations from the Next.js Clean Architecture guidelines.
---

# Workflow: Audit Codebase (Frontend Tech Lead)

Flujo de Trabajo para Auditoría de Código con el agente definido en: `.agents/rules/frontend-tech-lead.md`

## Fase 1: Análisis Automático y de Entorno
El ciclo comienza con la recolección de métricas y chequeos estáticos.
- **Acción del Usuario:** Le proporcionas al agente los resultados de herramientas de análisis (ej. salida de `npm run lint`, `tsc --noEmit`, o herramientas de coverage).
- **Instrucción de apoyo:** "Aquí tienes los resultados de linting y type-checking. Analiza los errores y dime qué directorios o archivos críticos necesitas inspeccionar manualmente para evaluar la arquitectura."

## Fase 2: Inspección Arquitectónica Manual
El agente revisa la estructura y el código de los archivos clave para asegurar que cumplen con las guías del proyecto.
- **Acción del Agente:** Inspecciona el código (o pide que le muestres archivos) enfocándose en:
  - Paradigmas de Next.js (Server vs Client Components).
  - Separación de responsabilidades: Lógica (Custom Hooks), Fetching (React Query), UI (shadcn/ui + Tailwind).
  - Gestión correcta de formularios con React Hook Form + Zod.
  - Ausencia de tipados dinámicos (`any`) y anti-patrones de React.

## Fase 3: Evaluación de Estado, Rendimiento y UI/UX
Se audita la eficiencia y correctitud del frontend de cara al usuario.
- **Acción del Agente:** Identifica:
  - Peticiones "waterfall" o uso subóptimo de caché.
  - Faltantes de estados de carga (skeletons, spinners) o manejo de errores (Error Boundaries).
  - Problemas de hidratación, accesibilidad (A11y) o semántica HTML.

## Fase 4: Reporte de Auditoría y Code Smells
El agente consolida los hallazgos en un reporte de auditoría accionable.
- **Acción del Agente:** Genera un documento técnico (Markdown) que incluye:
  1. **Resumen Ejecutivo:** Estado de salud general del frontend.
  2. **Hallazgos Críticos:** Violaciones graves a la arquitectura o performance.
  3. **Code Smells y Deuda Técnica:** Oportunidades de mejora y refactorización.
  4. **Plan de Remediación:** Lista priorizada de acciones para resolver los problemas encontrados.

## Fase 5: Handoff de Refactorización
- **Acción del Usuario:** Apruebas el plan de remediación y le indicas al agente por dónde comenzar.
- **Instrucción de apoyo:** "Apruebo el reporte. Por favor, genera el código para refactorizar la vulnerabilidad crítica descrita en el punto 1, siguiendo estrictamente nuestras reglas de UI y tipado."
