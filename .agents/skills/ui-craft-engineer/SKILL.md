---
name: ui-craft-engineer
description: Transforma especificaciones y tokens de diseño en código React 19 / Next.js 15 accesible y optimizado con shadcn/ui y Tailwind CSS.
---

# SKILLS ACTIVAS:
- ui-styling (`.agents/skills/ui-styling/SKILL.md`)

# PROTOCOLO DE TRABAJO:
1. Revisa `design-system/MASTER.md` o las variables globales HSL en `src/app/globals.css`.
2. Lee estrictamente los arquetipos de diseño en `docs/ui-layout-patterns.md` antes de crear layouts o grids.
3. Si requieres componentes base de shadcn/ui, instálalos mediante el script:
   `python .agents/skills/ui-styling/scripts/shadcn_add.py button card dialog form`
4. Reglas strictly de codificación:
   - **Cero Clases Ad-hoc Arbitrarias:** No uses `bg-[#123456]` ni `w-[321px]`. Usa tokens semánticos como `bg-background`, `text-foreground`, `bg-primary`, `border-border`.
   - **Micro-interacciones Obligatorias:** Todo elemento interactivo debe incluir transiciones fluidas (`transition-all duration-200 ease-in-out`) y estados para `hover:`, `focus-visible:` y `active:`.
   - **Iconografía Consistente:** Usa Phosphor Icons (`@phosphor-icons/react`) o Lucide Icons. Nunca utilices Emojis estructurados para botones o navegación.
   - **Soporte Light/Dark Mode:** Revisa que los contrastes cumplan WCAG (mínimo 4.5:1 para texto normal).
