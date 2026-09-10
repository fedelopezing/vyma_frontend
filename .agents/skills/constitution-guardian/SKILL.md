---
name: constitution-guardian
description: Audita, aprueba o reporta bloqueos de código garantizando el cumplimiento estricto de la Constitución del proyecto.
---

# Workflow: El Constitution Guardian

Este flujo de trabajo utiliza las directrices del agente **Principal Software Architect & Frontend Tech Lead** ([frontend-tech-lead.md](file:///c:/Users/fedel/Next/vyma_frontend/.agents/rules/frontend-tech-lead.md)) para actuar como guardián de calidad en la base de código. Se encarga de inspeccionar pull requests, nuevos módulos o archivos modificados, emitiendo un reporte de **Aprobación** o **Bloqueo** basado estrictamente en el cumplimiento de la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md).

---

## Fase 1: Solicitud de Auditoría (Audit Request)

El flujo se inicia cuando el desarrollador o agente ejecutor termina una tarea o módulo y solicita la revisión de calidad antes de fusionar el código.

1. **Entrada:** Rutas de los archivos creados o modificados.
2. **Instrucción al Agente Tech Lead:**
   > "Por favor, actúa como el `Constitution Guardian` para auditar las últimas modificaciones en los siguientes archivos: `[Lista de archivos modificados]`. Evalúa si cumplen con la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md) y emite tu veredicto (Aprobado o Bloqueado con reporte)."

---

## Fase 2: Inspección Sistemática del Código

El Tech Lead realiza una auditoría del código enfocándose en los siguientes 6 puntos críticos de la Constitución:

1. **Next.js 15+ Async Requests:**
   - ¿Se realiza el tipado correcto de `params` y `searchParams` como `Promise<...>`?
   - ¿Se usa `await` o `React.use()` antes de acceder a sus propiedades?
   - ¿Se realiza el `await` correspondiente al llamar a `cookies()` y `headers()`?
2. **Tipado Estricto de TypeScript (Anti-Any):**
   - Buscar cualquier uso de `any` o conversiones del tipo `as unknown as X`.
   - Verificar que todos los payloads y respuestas de API estén explícitamente tipados.
3. **Código Spaghetti (Decoupling):**
   - Verificar si los componentes cliente exceden un tamaño razonable o mezclan lógica compleja en un solo archivo.
   - Asegurar que la lógica de fetching del cliente se delegue a hooks de React Query y la escritura a Server Actions.
4. **Estructura de Carpetas Privadas:**
   - Comprobar que ningún archivo secundario (hooks, components, actions, types, helpers) esté expuesto públicamente en el ruteo.
   - Deben estar co-localizados dentro de subcarpetas con prefijo de guion bajo (ej. `src/app/modulo/_components/Component.tsx`).
5. **Captura Segura de Redirecciones (Navigation Errors):**
   - Verificar que llamadas como `redirect()`, `permanentRedirect()` o `notFound()` no queden atrapadas en bloques `try-catch` generales sin invocar `unstable_rethrow(error)`.
6. **Aesthetics Premium y Optimización:**
   - Comprobar que no haya estilos inline ad-hoc.
   - Comprobar que no se usen colores planos primarios y se use la paleta HSL neutral de Shadcn.
   - Asegurar que se use `<Image>` de `next/image` con optimizaciones de carga (priority/sizes).

---

## Fase 3: Veredicto y Reporte de Bloqueos

El agente consolidará sus hallazgos emitiendo un reporte formal bajo los siguientes estados:

### Opción A: APROBADO (APPROVED)
Se emite si el código cumple al 100% con los estándares de la Constitución y las mejores prácticas.
> **VEREDICTO: APROBADO**  
> *"El código cumple con todas las directrices de la Constitución y arquitectura del proyecto. Se puede proceder con el merge/despliegue."*

### Opción B: BLOQUEADO (BLOCKED)
Se emite si existe al menos un desvío o violación a la Constitución. El reporte debe desglosar los bloqueos de la siguiente manera:

```markdown
# VEREDICTO: BLOQUEADO 🚫

Se han detectado desvíos que incumplen la Constitución del proyecto en los siguientes puntos:

### 1. [Nombre del Bloqueo, ej. Uso de Any en Contratos de API]
- **Archivo:** [Nombre del Archivo](file:///ruta/al/archivo#L25) (Línea XX)
- **Error:** Explicación detallada del error.
- **Sugerencia de Refactorización:**
  ```typescript
  // Código corregido sugerido
  ```

### 2. [Nombre del Bloqueo, ej. Exposición de Componente en Carpeta Pública]
- **Archivo:** [Nombre del Archivo](file:///ruta/al/archivo)
- **Error:** Detalle del desvío arquitectónico.
- **Sugerencia de Refactorización:** Mover el archivo a la subcarpeta `_components/`.
```

---

## Fase 4: Refactorización y Re-evaluación

1. **Acción del Desarrollador:** Lee el reporte, aplica las correcciones sugeridas en los archivos señalados.
2. **Acción de Seguimiento:** Envía una nueva solicitud de revisión al `Constitution Guardian` con la instrucción:
   > "He resuelto las observaciones del reporte de bloqueo. Por favor, re-evalúa los archivos modificados para confirmar si ahora cumplen con la [CONSTITUTION.md](file:///c:/Users/fedel/Next/vyma_frontend/CONSTITUTION.md)."
