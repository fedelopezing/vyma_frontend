---
description: Eleva la calidad de UI/UX de un módulo o pantalla completa utilizando el skill interface-design, design tokens y Google Stitch si aplica.
---

# Workflow: `/improve-ui-ux` — Craft & Experiencia de Interfaz

Este workflow es operado por el agente **UI/UX Designer** (`.agents/rules/ui-ux-designer.md`). Su objetivo es transformar pantallas funcionales en interfaces de nivel premium (Stripe, Linear, Vercel standards) sin modificar la lógica de negocio ni romper límites de RSC.

- **Comando:** `/improve-ui-ux`
- **Contexto Requerido:** Ruta del módulo o pantalla (ej: `src/app/(admin)/reservas/`).
- **Opcional:** ID o nombre de pantalla en Google Stitch.

---

## 📋 Protocolo de Ejecución

### Fase 0: Pre-condición y Verificación Inicial
Asegúrate de que el código base esté funcional antes del diseño:
```bash
npm run harness:verify
```

### Fase 1: Memoria de Sistema e Intención
1. Lee `.interface-design/system.md` si ya existe para cargar las decisiones tomadas (ratio tipográfico, escala de elevación, densidad y estrategia de profundidad).
2. Si no existe, realiza la **Exploración de Dominio** (Conceptos, Mundo de color natural, Elemento signature y 3 defaults a rechazar).
3. Formula el brief de intención antes de escribir código:
   - **Humano & Tarea**: ¿Quién es y qué viene a hacer?
   - **Punto Focal**: ¿Cuál es el elemento principal que debe destacar?
   - **Densidad & Ritmo**: Compacto vs aireado.

### Fase 2: Auditoría Visual y de Estados
Inspecciona los componentes del módulo en `_components/`:
- ¿Existen estados completos (`hover:`, `focus-visible:`, `active:`, `disabled`, `loading`, `empty`, `error`)?
- ¿Se usan clases ad-hoc (`bg-[#...]`) que deban ser reemplazadas por tokens semánticos (`bg-background`, `border-border`)?
- ¿Hay etiquetas nativas `<img>` que deban migrarse a `<Image>`?
- ¿Las transiciones son fluidas (`transition-all duration-200 ease-in-out`)?

### Fase 3: Integración con Google Stitch (Si aplica)
Si el usuario proporcionó un diseño o ID de pantalla en Google Stitch:
1. Aplica el skill `develop-stich` para contrastar paddings y variantes de Shadcn.
2. Traduce medidas a la escala oficial de Tailwind (4px = 1 unit).

### Fase 4: Refactorización Estética
Aplica los cambios en los archivos JSX/TSX:
- Mantén intactas las Server Actions, hooks y props de negocio.
- No añadas `'use client'` a `page.tsx` ni a `layout.tsx`.

### Fase 5: Validación con el Arnés
```bash
npm run harness:audit
npm run harness:verify
```

### Fase 6: Actualización de Memoria
Si se introdujeron componentes o patrones reutilizables (usados 2+ veces), regístralos en `.interface-design/system.md`.
