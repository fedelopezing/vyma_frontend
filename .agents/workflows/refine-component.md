---
description: Pulido quirúrgico de UI/UX de un componente específico sin alterar lógica de negocio ni dependencias externas.
---

# Workflow: `/refine-component` — Refinamiento Quirúrgico de Componente

Este workflow es operado por el agente **UI/UX Designer** (`.agents/rules/ui-ux-designer.md`) cuando se desea ajustar, embellecer o mejorar la experiencia de **un único componente** específico.

- **Comando:** `/refine-component`
- **Contexto Requerido:** Ruta del componente (ej: `src/app/(admin)/reservas/_components/ReservationsTable.tsx`) + Objetivo visual puntual (ej: "mejorar contraste de encabezados y estados de fila").

---

## 📋 Protocolo de Ejecución

### Fase 1: Análisis de Impacto y Contrato Público
1. Lee el componente objetivo y rastrea sus consumidores directos (grep de imports).
2. **Regla de Oro**: NO alterar la interfaz de `props` públicas ni remover directivas existentes (`'use client'`).
3. Consulta `.interface-design/system.md` para extraer la paleta de tokens semánticos, espaciados y curvaturas de bordes adoptadas.

### Fase 2: Formulación del Mini-Brief
Define en 4 líneas:
- **Rol del Componente**: ¿Qué acción o información representa?
- **Punto de Mejora**: ¿Legibilidad, micro-interacción, accesibilidad o jerarquía?
- **Estados Requeridos**: Confirmar presencia de `hover:`, `active:`, `focus-visible:` y estados de datos.
- **Tokens Semánticos**: Identificar equivalentes HSL para cualquier estilo visual a introducir.

### Fase 3: Edición Quirúrgica
1. Aplica cambios únicamente visuales/estructurales en el archivo del componente.
2. Si el componente usa Shadcn/UI (`button.tsx`, `card.tsx`), utiliza las variantes oficiales con CVA en lugar de concatenar cadenas arbitrarias extensas.
3. Incorpora transiciones suaves (`transition-all duration-200 ease-in-out`).

### Fase 4: Compuertas del Arnés Enfocadas
Verifica que el componente no introduzca regresiones:
```bash
# 1. Auditoría sobre el archivo modificado
npx ts-node scripts/harness/constitution-audit.ts <ruta-al-componente>

# 2. Tests asociados
npm run harness:test:changed

# 3. Puerta de calidad unificada
npm run harness:verify
```

### Fase 5: Reporte Antes/Después
Presenta un resumen conciso:
- **Mejoras aplicadas**: Lista de cambios de craft (jerarquía, contraste, estados).
- **Verificación**: Estado de las compuertas del arnés.
