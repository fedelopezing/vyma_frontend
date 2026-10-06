# 🤖 Antigravity Multi-Model & AI Harness Guide — Vyma Frontend

Este documento es la guía principal de operación para cualquier agente o modelo que trabaje dentro del entorno **Antigravity** en el proyecto **Vyma Frontend** (Next.js 15 / React 19 / Tailwind CSS).

---

## 🎯 Estrategia Multi-Modelo en Antigravity

Dentro de Antigravity, alternamos el modelo según la naturaleza de la fase de desarrollo para optimizar razonamiento, precisión y velocidad:

| Fase del Ciclo | Modelo Recomendado en Antigravity | Rol Principal | Responsabilidades |
| :--- | :--- | :--- | :--- |
| **Fase 1: Diseño Técnico** | **Claude Sonnet** *(Razonamiento)* | Architect Tech Lead | Ingesta de PRDs, delimitación de límites RSC vs Client, diseño de Server Actions, redacción del RFC Técnico y desglose atómico con gates del arnés. |
| **Fase 2: Construcción Modular** | **Gemini** *(Ejecución Rápida)* | Frontend Developer | Codificación capa por capa (`_types` ➔ `_actions` ➔ `_hooks` ➔ `_components` ➔ `page.tsx`) y tests unitarios `.spec.ts` con Vitest. |
| **Fase 3: Craft UI / UX** | **Claude Sonnet / Gemini** | UI/UX Designer | Aplicación estricta de `.agents/skills/interface-design`, brief de diseño, jerarquía, tokens semánticos, micro-animaciones, estados y pulido con Google Stitch si aplica. |
| **Fase 4: Auditoría DoD** | **Claude Sonnet / Gemini** | Constitution Guardian | Ejecución de `npm run harness:verify`, inspección AST de CONSTITUTION.md y emisión de veredicto final (APROBADO / BLOQUEADO). |
| **Ruta de Mantenimiento** | **Gemini** *(Ejecución Rápida)* | Bug Hunter Specialist | Análisis de Causa Raíz (RCA), aplicación de parches atómicos y test anti-regresión con Vitest. |
| **Toque a Componente** | **Gemini** *(Ejecución Rápida)* | UI/UX Designer | Ejecución del workflow `/refine-component`, pulido de un componente aislado sin tocar lógica de negocio. |

---

## 🛡️ Comandos Obligatorios del Arnés de IA (AI Harness)

Cualquier modelo operando en Antigravity debe utilizar y respetar las compuertas deterministas del arnés:

```bash
# 1. Puerta Maestra (Gate Obligatorio antes de dar por cerrada una tarea o PR)
npm run harness:verify

# 2. Auditoría AST de la Constitución de Frontend (~200 ms)
npm run harness:audit

# 3. Tests ultrarrápidos sobre archivos impactados (Vitest)
npm run harness:test:changed

# 4. Linter enfocado en archivos modificados
npm run harness:lint:changed

# 5. Verificación estricta de tipos TypeScript
npm run harness:typecheck

# 6. Cobertura completa de tests del frontend
npm run test:cov
```

---

## 📜 Reglas Constitucionales Inviolables (CONSTITUTION.md)

Todo código generado por cualquier modelo en Antigravity debe cumplir estrictamente:

1. **Zero Any Policy**: Cero `any` en código de producción (`src/**/*.ts`, `src/**/*.tsx`). Usar interfaces explícitas o `unknown` con type guards.
2. **React Server Components (RSC) por defecto**: `page.tsx` y `layout.tsx` NUNCA deben llevar `'use client'`. La interactividad vive exclusivamente en componentes hoja dentro de `_components/`.
3. **Data Fetching y Mutaciones**: El fetch inicial ocurre en Server Components; las mutaciones ocurren exclusivamente mediante Server Actions en `_actions/`.
4. **Optimización de Medios**: Prohibido usar `<img />` nativo en JSX; usar siempre el componente `<Image>` de `next/image`.
5. **Nomenclatura y Co-localización**: Componentes en `PascalCase.tsx`. Código interno de rutas co-localizado en carpetas privadas (`_components`, `_actions`, `_hooks`, `_types`).
6. **Tokens Semánticos**: Prohibido inventar clases ad-hoc (ej: `bg-[#123456]`, `w-[321px]`). Utilizar variables CSS semánticas de Shadcn/UI y la escala de Tailwind.
7. **APIs de Navegación de Next.js**: Nunca capturar `redirect()`, `notFound()` en bloques `try/catch` sin usar `unstable_rethrow(error)`.
8. **Higiene y Feedback**: Prohibido `console.log` o `alert()`. Utilizar notificaciones Toastify para feedback interactivo al usuario.
