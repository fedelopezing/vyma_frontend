---
description: Flujo de trabajo para diagnosticar y resolver bugs o realizar ajustes quirúrgicos en componentes y flujos existentes en Next.js 15 / React 19 siguiendo next-best-practices.
---

# Workflow: `/fix-bug` — Diagnóstico y Resolución Quirúrgica de Bugs

Este workflow guía al agente como **Frontend Bug Hunter & Quality Engineer** para investigar, diagnosticar y corregir bugs, fallos de renderizado, desajustes de hidratación o pequeños ajustes en la aplicación sin romper código existente y respetando estrictamente las mejores prácticas de Next.js y el Design System.

- **Comando:** `/fix-bug`
- **Skills Activas:** 
  - `next-best-practices` (`.agents/skills/next-best-practices/SKILL.md`)
  - `ui-styling` (`.agents/skills/ui-styling/SKILL.md`)

---

## 🎯 Principio Fundamental: Enfoque Quirúrgico (Laser-focused)
1. **Mínimo impacto, máxima precisión:** Modifica solo las líneas necesarias. No realices refactors masivos que alteren contratos de tipos no solicitados.
2. **Cero regresiones:** Asegúrate de que las funcionalidades y props existentes sigan operativas.
3. **Cumplimiento de estándares:** Todo fix debe respetar Next.js 15+, React 19, TypeScript estricto y tokens semánticos de Tailwind.

---

## 📋 Fases del Workflow

### Fase 1: Diagnóstico y Clasificación del Bug

Identifica la categoría del problema:

| Categoría | Síntomas Comunes | Checklist Inmediato |
|---|---|---|
| **RSC & Boundaries** | Error `Event handlers cannot be passed to Client Component props` o `async Client Component` | ¿Falta `'use client'`? ¿Se pasan funciones no serializables desde RSC? |
| **Async APIs (Next 15+)** | `searchParams` o `params` devuelven `Promise { <pending> }` | Requieren `await props.searchParams` o `await props.params` en Server Components/Páginas. |
| **Hydration Mismatch** | `Text content did not match server-rendered HTML` | Fechas renderizadas con formato local, `window`/`localStorage` usados en primer render, HTML anidado inválido (ej. `<p>` dentro de `<p>`). |
| **CSR Bailout / Suspense** | Warning sobre `useSearchParams()` forzando CSR en toda la página | Envolver el componente cliente que usa `useSearchParams()` dentro de `<Suspense fallback={...}>`. |
| **Server Actions & Errors** | Redirect o `notFound()` no funcionan dentro del try/catch | En Server Actions, el bloque `catch` DEBE incluir `unstable_rethrow(error)` para no atrapar errores internos de navegación. |
| **Data Fetching / React Query** | Datos no se actualizan tras mutación o parpadeo de pantalla | Verificar `queryKey`, invalidación de cache (`queryClient.invalidateQueries`), y uso de `placeholderData: (prev) => prev` para transiciones suaves. |
| **UI & Tokens** | Colores hardcodeados, desalineaciones, faltan estados de carga | Usar tokens semánticos (`bg-primary`, `text-muted-foreground`, etc.), micro-interacciones (`transition-all duration-200`) y estados skeleton. |

---

### Fase 2: Reglas de Oro `next-best-practices`

Al preparar el fix, valida los siguientes puntos clave:

#### 1. Server Components vs Client Components
```tsx
// ❌ Incorrecto: Componente cliente asíncrono
"use client";
export default async function ClientComponent() { ... }

// ✅ Correcto: Server Component async o Client Component sincrónico con hooks
// RSC:
export default async function ServerPage(props: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await props.searchParams;
  return <ClientView initialId={id} />;
}
```

#### 2. Server Actions con Manejo Seguro de Excepciones
```typescript
"use server";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api } from "@/lib";

export async function deleteEntity(id: string) {
  try {
    await api.delete(`/entity/${id}`);
    revalidatePath("/admin/entity");
    return { success: true };
  } catch (error) {
    // ⚠️ Obligatorio: no atrapar NEXT_REDIRECT o NEXT_NOT_FOUND
    unstable_rethrow(error);
    return { success: false, error: "Ocurrió un error al eliminar." };
  }
}
```

#### 3. Optimización de Imágenes y Assets
```tsx
// ❌ Incorrecto: Etiqueta <img> estándar sin optimizar
<img src={url} alt={title} className="w-10 h-10" />

// ✅ Correcto: next/image con responsive sizing
<div className="relative w-10 h-10 rounded-lg overflow-hidden">
  <Image src={url} alt={title} fill sizes="40px" className="object-cover" />
</div>
```

---

### Fase 3: Aplicación del Fix

1. **Aísla el archivo o capa específica:**
   - Contratos/Validación: `_types/index.ts` o `@core/types/`
   - Data & Actions: `_actions/` o `_hooks/`
   - Vista e Interacción: `_components/` o `page.tsx`
2. **Aplica el parche:**
   - Conserva los docstrings y nombres de funciones existentes.
   - Limpia variables o imports sin usar (clean code).
   - Asegura accesibilidad (ARIA labels, focus visible, navegación por teclado).

---

### Fase 4: Verificación y Validación

1. **Chequeo estático de TypeScript:**
   ```powershell
   node node_modules/typescript/bin/tsc --noEmit
   ```
2. **Validación visual y funcional:**
   - Verificar estados de carga (skeleton/loader).
   - Probar valores vacíos/nulos (empty states).
   - Probar feedback al usuario (Toast de éxito/error).
3. **Reportar al usuario:**
   - Causa raíz del bug.
   - Archivos modificados y por qué la solución es robusta.
   - Confirmación de que TypeScript compila con cero errores.
