---
description: Flujo de Trabajo para implementar el código detallado en un RFC Técnico utilizando el agente Senior Frontend Developer
---

# Workflow: El Ejecutor Modular

Este flujo de trabajo guía al agente **Senior Frontend Developer** ([frontend-developer.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/rules/frontend-developer.md)) en la implementación secuencial e incremental del código base de una funcionalidad, basándose en la sección **5. Sequential Implementation Plan** de un RFC Técnico aprobado (generado mediante [create-rfc.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/workflows/create-rfc.md)) y respetando siempre la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md).

---

## Fase 1: Lectura del RFC y Configuración del Checklist

1. **Entrada:** El desarrollador humano proporciona la ruta del RFC técnico aprobado en `docs/RFCs/`.
2. **Instrucción al Agente Senior Developer:**
   > "Por favor, lee el RFC aprobado en `[Ruta del RFC, ej. docs/RFCs/001-admin-noticias.md]`. Extrae la sección `5. Sequential Implementation Plan` y crea un checklist local. Utiliza tu perfil para comenzar a implementar la primera tarea de la Capa 1."
3. **Comportamiento del Agente:** El agente lee el RFC, extrae el plan de implementación y responde confirmando las tareas identificadas y la estructura de archivos que va a crear o modificar.

---

## Fase 2: Implementación Incremental por Capas

El Senior Developer implementará la funcionalidad de manera incremental, capa por capa, para evitar errores de compilación masivos y asegurar que cada componente esté debidamente tipado y probado.

### Capa 1: Contratos, Interfaces y Tipos (Zod + TypeScript)
- Crear los esquemas de validación Zod y las interfaces de TypeScript.
- Ubicación: `src/@core/types/` (si son globales) o la carpeta privada `_types/` del módulo.
- **Acción:** Escribir el código y validar que TypeScript no arroje errores de tipo.

### Capa 2: Peticiones API y Acciones del Servidor (Axios + Server Actions)
- Implementar las llamadas API con la instancia interceptada de Axios (`src/lib/axios.ts`) en `src/@core/actions/`.
- Crear los Server Actions para mutaciones (formularios, acciones de botones) en la carpeta privada `_actions/` del módulo.
- **Acción:** Validar la importación correcta de Axios y el uso correcto de `'use server'`.

### Capa 3: UI Primitivas / Componentes Hoja (Tailwind + Shadcn/UI)
- Desarrollar los componentes visuales interactivos y estáticos en `_components/` (ej. tablas, formularios, botones interactivos).
- Marcar con `'use client'` únicamente los componentes hoja que requieran estado, efectos o APIs del navegador.
- Seguir la estética premium de la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md) (animaciones suaves de hover, colores HSL armónicos de shadcn).

### Capa 4: Custom Hooks y Estado (React Query)
- Crear los custom hooks en `_hooks/` o `src/hooks/` envolviendo las consultas a la API con TanStack React Query.
- Definir claves de consulta (`queryKey`) coherentes y manejar correctamente el estado de carga (`isLoading`, `isFetching`) y revalidación.

### Capa 5: Ensamblaje de Vistas y Ruteo (RSC)
- Integrar todos los componentes, hooks y acciones en las vistas principales del módulo (`page.tsx` y `layout.tsx`).
- Asegurar que estas vistas sean Server Components por defecto y manejen la carga inicial de datos.
- Configurar las pantallas de error y carga específicas mediante `error.tsx` y `loading.tsx`.

---

## Fase 3: Verificación y Control de Calidad Local

Antes de entregar cada tarea o dar por concluido el módulo, el agente debe:
1. **Comprobar Next.js 15+ Params:** Validar que todos los `params` y `searchParams` dinámicos estén tipados como `Promise` y debidamente esperados con `await` o desenvueltos con `React.use()`.
2. **Control de Redirecciones:** Asegurarse de no silenciar los redireccionamientos de Next.js (`redirect()`, `notFound()`) dentro de bloques `try-catch` genéricos.
3. **Optimización de Imágenes y Fuentes:** Validar que no se usen etiquetas `<img>` y en su lugar se use el componente `Image` de `next/image` con tamaños y prioridades adecuadas.
4. **Verificación de Compilación:** Proponer o ejecutar localmente comandos de análisis estático:
   - `npm run lint` para reglas de código.
   - `npm run build` para validar que el tipado y la compilación de producción no tengan errores.

---

## Fase 4: Handoff y Reporte de Progreso

1. Por cada tarea completada, el agente debe actualizar su reporte indicando:
   - Archivos creados o modificados con sus respectivas rutas clicables.
   - Estado del checklist del plan (ej. `[x] Capa 1`, `[/] Capa 2`, `[ ] Capa 3`).
   - Cualquier decisión técnica o supuesto asumido durante el desarrollo.
2. Al finalizar todas las capas, el agente presentará el módulo listo para revisión humana y pruebas funcionales.
