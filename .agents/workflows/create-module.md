---
description: Flujo de Trabajo para generar y estructurar nuevos módulos aplicando Next.js Best Practices y Convenciones de Carpetas
---

# Workflow: Creación de Módulos (Module Scaffolding)

Trabajarás con el agente definido en: `.agents/rules/module-generator.md` y aplicarás estrictamente las reglas definidas en la skill `/next-best-practices`.

## Fase 1: Definición del Módulo
**Acción del Usuario:** Indica el nombre del módulo y sus requerimientos básicos.
**Instrucción de apoyo:** "Quiero crear un nuevo módulo llamado [Nombre del Módulo]. Su ruta base será `/[ruta]`. Debe contener [X sub-vistas, operaciones CRUD, etc.]."
**Acción del Agente:** El agente analizará los requerimientos y puede hacer preguntas aclaratorias enfocadas en la arquitectura: interactividad necesaria, estrategias de fetching de datos (Server Components vs Client Components) y necesidades de UI específicas (como `loading.tsx` o `error.tsx`).

## Fase 2: Propuesta de Arquitectura de Carpetas
**Acción del Agente:** Basado en los requerimientos y en las convenciones de Next.js App Router, el agente propone un árbol de directorios para el módulo. Esto incluirá:
- Archivos de rutas especiales (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`).
- Carpetas privadas con el prefijo `_` para el módulo (ej. `_components`, `_actions`, `_lib`, `_types`, `_hooks`) para asegurar la co-localización del dominio.
- Identificación clara de qué componentes serán Server Components y cuáles usarán `'use client'`.

**Acción del Usuario:** Revisa el árbol de directorios propuesto.
**Instrucción de apoyo:** "Revisa la estructura propuesta. Si estás de acuerdo, apruébala para proceder con la generación del código. Si no, sugiere cambios."

## Fase 3: Generación del Código Base
**Acción del Usuario:** Aprueba la estructura y ordena la creación.
**Instrucción de apoyo:** "Estructura aprobada. Genera el código base para los archivos propuestos."
**Acción del Agente:** El agente genera el código inicial para cada archivo propuesto, asegurando:
- Uso correcto de Next.js App Router (sin exportaciones incompatibles).
- Tipado estricto con TypeScript.
- Respeto por los RSC Boundaries (no mezclar lógica de cliente en Server Components).
- Manejo correcto de Server Actions e inyección de dependencias asíncronas de la versión 15+.
