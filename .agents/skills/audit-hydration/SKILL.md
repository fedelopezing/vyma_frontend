---
name: audit-hydration
description: Audita hidratación, de-optimización de páginas (bailout) y límites de componentes cliente en Next.js 15 y React 19.
---

# Workflow: Auditoría de Hidratación y Fronteras de Cliente (Pre-Review)

Este flujo de trabajo utiliza las directrices del agente **Principal Software Architect & Frontend Tech Lead** ([frontend-tech-lead.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/rules/frontend-tech-lead.md)) para realizar una auditoría preventiva del código antes de enviar un Pull Request. El objetivo es identificar errores de desajuste de hidratación (*hydration mismatches*), fugas de APIs del navegador en el renderizado del servidor (SSR) y de-optimizaciones por falta de límites de Suspense en Next.js 15 / React 19.

---

## Fase 1: Solicitud de Auditoría de SSR y RSC

El desarrollador solicita la auditoría sobre componentes cliente recién creados o modificados, o tras realizar integraciones complejas de páginas.

1. **Entrada:** Rutas de los archivos del módulo o componentes específicos que se desean auditar.
2. **Instrucción al Agente Tech Lead:**
   > "Por favor, ejecuta el `Workflow de Auditoría de Hidratación y Fronteras` para los siguientes componentes: `[Lista de archivos, ej. src/app/dashboard/_components/AnalyticsChart.tsx]`. Inspecciona si son seguros para el renderizado del servidor y si respetan las fronteras RSC/Cliente de la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md)."

---

## Fase 2: Ejecución del Checklist de Seguridad SSR/RSC

El Tech Lead analizará el código ejecutando estrictamente los siguientes tres controles fundamentales:

### 1. Fuga de APIs del Navegador (Hydration Mismatch)
*¿El componente utiliza objetos globales del navegador directamente en su renderizado inicial?*
- **Check:** Comprobar si hay accesos directos a `window`, `document`, `localStorage`, `sessionStorage`, `navigator` o `location` en el cuerpo del componente (fuera de `useEffect` o de manejadores de eventos).
- **Ejemplo Incorrecto:**
  ```tsx
  'use client';
  export default function MyComponent() {
    const theme = localStorage.getItem('theme'); // 🚫 Fallará durante el SSR en el servidor
    return <div>Theme: {theme}</div>;
  }
  ```
- **Solución Requerida:** Uso de estado `mounted` controlado mediante `useEffect`:
  ```tsx
  'use client';
  import { useEffect, useState } from 'react';
  export default function MyComponent() {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    if (!mounted) return <Skeleton />;
    const theme = localStorage.getItem('theme');
    return <div>Theme: {theme}</div>;
  }
  ```

### 2. Props No Serializables en la Frontera Server-Client
*¿Se están transmitiendo tipos de datos incompatibles a través de la frontera de `'use client'`?*
- **Check:** Evaluar los puntos donde un Server Component (RSC) renderiza un Client Component. Verificar que ninguna de las propiedades (props) sea una instancia de clase cruda, objeto `Date` sin serializar, `Map`, `Set` o funciones complejas.
- **Ejemplo Incorrecto:**
  ```tsx
  // Server Component
  export default async function Page() {
    const item = await db.getItem(); // item.createdAt es una instancia de Date cruda
    return <ClientDetails item={item} />; // 🚫 Error de serialización en consola
  }
  ```
- **Solución Requerida:** Convertir a cadenas ISO, objetos planos o tipos primitivos antes de pasar la prop:
  ```tsx
  // Server Component
  export default async function Page() {
    const item = await db.getItem();
    const serializedItem = {
      ...item,
      createdAt: item.createdAt.toISOString() // ✅ Serializado correctamente
    };
    return <ClientDetails item={serializedItem} />;
  }
  ```

### 3. De-optimización por uso de `useSearchParams` (Bailout de Suspense)
*¿El consumo de parámetros de búsqueda en cliente rompe el renderizado estático/SSR de la página entera?*
- **Check:** Buscar si algún componente cliente hace uso del hook `useSearchParams` de `next/navigation`.
- **Requisito Obligatorio:** Todo componente cliente que use `useSearchParams` debe estar envuelto en un límite `<Suspense>` en su componente superior (padre) para evitar que la de-optimización del cliente de-optimice toda la página HTML estática durante la compilación.
- **Ejemplo de Corrección:**
  ```tsx
  // page.tsx (Server Component)
  import { Suspense } from 'react';
  import FilterComponent from './_components/FilterComponent'; // Usa useSearchParams

  export default function Page() {
    return (
      <main>
        <Suspense fallback={<FilterSkeleton />}>
          <FilterComponent />
        </Suspense>
      </main>
    );
  }
  ```

---

## Fase 3: Reporte de Auditoría y Plan de Corrección

El agente responderá con un veredicto estructurado:

- Si no hay fallos:
  > **AUDITORÍA DE HIDRATACIÓN: CORRECTA (SAFE) ✅**  
  > *"Los componentes analizados son completamente seguros para SSR y no presentan fugas de API, problemas de de-optimización de Suspense o errores de serialización de props."*

- Si se detectan desvíos:
  > **AUDITORÍA DE HIDRATACIÓN: REQUERIDA ACCIÓN (ACTION REQUIRED) ⚠️**  
  >
  > Se han identificado las siguientes observaciones críticas:
  >
  > - **[Archivo.tsx - Línea XX]:** Explicación del problema (ej. Fuga de `localStorage` en renderizado inicial).
  >   - *Acción correctora:* Código de ejemplo sugerido para corregir el desajuste de hidratación.
