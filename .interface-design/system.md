# Sistema de Diseño y Memoria Visual — Vyma Frontend

Este archivo es la memoria viva del sistema de diseño para el agente `ui-ux-designer` y el skill `interface-design`. Define las decisiones ya tomadas para mantener una consistencia visual implacable a lo largo de todo el panel administrativo.

---

## 🎨 Dirección y Personalidad (Intent & Feel)

- **Mundo y Metáfora**: Centro de operaciones y gestión médica/empresarial de precisión. Sobrio, de alta legibilidad, tecnológico pero acogedor.
- **Color Principal**: *Vyma Cyan* (`#21DEBE` / `hsl(170 74% 50%)`). Acento vibrante que comunica acción, salud y vitalidad.
- **Superficies**: *Deep Enterprise Slate* (`hsl(222 47% 6%)` en dark mode / blanco limpio en light mode).
- **Contraste de Elevación**: Progresión suave de luz en capas: Canvas (`222 47% 6%`) ➔ Card (`222 47% 10%`) ➔ Dropdown / Popover (`222 47% 12%`).

---

## 📐 Decisiones de Jerarquía y Composición

- **Un solo punto focal por pantalla**: El botón de acción principal (CTA primario en Vyma Cyan) o el dato métrico destacado.
- **Escala de Espaciado**: Base 4px / 8px. Densidad media-compacta para dashboards operativos:
  - Micro-gaps: `gap-1.5` (6px) o `gap-2` (8px) para iconos y etiquetas.
  - Componentes: `p-4` o `p-6` para tarjetas y tablas.
  - Secciones: `gap-6` o `gap-8` entre bloques mayores.
- **Tipografía**:
  - Encabezados: `font-semibold` o `font-bold` con ligero tracking negativo (`tracking-tight`).
  - Textos de soporte: `text-muted-foreground` con `text-xs` o `text-sm`.
  - Cifras dinámicas: `font-mono` o `tabular-nums` para evitar saltos de diseño.
- **Bordes y Redondeo**:
  - `rounded-lg` (8px) para inputs, botones y badges.
  - `rounded-xl` (12px - `--radius: 0.75rem`) para Cards y modales.
  - Bordes translúcidos discretos (`border-border` o `border-white/10`).

---

## 🔘 Matriz de Estados Obligatoria

Todo componente interactivo debe proveer:
- `hover:`: Realce de fondo sutil (`hover:bg-accent` o `hover:bg-primary/90`).
- `focus-visible:`: Anillo de foco accesible sin desbordar (`focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none`).
- `active:`: Micro-escala táctil (`active:scale-[0.98]`).
- `disabled:`: Opacidad reducida (`disabled:opacity-50 disabled:pointer-events-none`).
- `transición:`: `transition-all duration-200 ease-in-out` estándar.

---

## 📦 Patrones de Componentes Documentados

### Botón Primario (Action CTA)
- Clases: `bg-primary text-primary-foreground font-medium rounded-lg px-4 py-2 hover:bg-primary/90 transition-all duration-200 active:scale-[0.98]`
- Uso: Creación, confirmación, guardado.

### Tarjeta de Información (Card)
- Clases: `bg-card text-card-foreground border border-border/60 rounded-xl p-6 shadow-sm hover:border-border transition-all duration-200`
- Uso: Métricas, formularios agrupados, detalles de entidad.

### Tablas de Datos
- Encabezados: `text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-muted/40 py-3 px-4`
- Filas: `hover:bg-muted/30 transition-colors border-b border-border/40`
