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

### Cabecera Unificada de Sección (`SectionCard`)
- Clases: `border border-border/80 shadow-xs rounded-xl` con header `border-b border-border/40 pb-4`.
- Uso: Encabezado idéntico en las 5 tabs del módulo con icono de 40px en `p-2.5 rounded-lg bg-primary/10 text-primary`, título `text-lg font-semibold tracking-tight` y descripción `text-sm text-muted-foreground`.

### Ficha de Expediente (`PropertyList` y `PropertyItem`)
- Clases: Grid `dl` responsive (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5`).
- Etiquetas: `text-[11px] font-medium uppercase tracking-wider text-muted-foreground`.
- Valores: `text-sm font-semibold text-foreground` (con `font-mono tabular-nums` para RUC, identificadores y fechas). Botón copiar accesible con hit-area extendida y toast de confirmación.

### Insignia de Estado Semántica (`StatusBadge`)
- Variantes: `active` (`success`), `upcoming` (`info`), `expiring` (`warning`), `expired` (`destructive`), `neutral` (`muted`).
- Clases: `rounded-full px-2.5 py-0.5 text-xs font-medium border` sin colores crudos arbitrarios.

### Diálogo Centrado Unificado (`EntityDialog`)
- Clases: `max-w-[95vw] sm:max-w-lg` o `sm:max-w-xl` centrado, con header estructurado e icono, scroll interior en body (`max-h-[78vh]`) y soporte para modos `create`, `edit` y `view`.

### Menú de Acciones de Fila y Confirmación de Baja (`RowActionsMenu` & `ConfirmDeleteDialog`)
- `RowActionsMenu`: Botón de 32×32 con icono `MoreHorizontal` desplegando opciones "Ver detalles", "Editar" y "Eliminar" (en `text-destructive`).
- `ConfirmDeleteDialog`: `AlertDialog` compartido con `useTransition` y loader para feedback determinista.

### Campos Monetarios y Numéricos con Separador de Miles
- Clases: `<Input type="text" inputMode="numeric" className="font-mono text-left" />`
- Comportamiento: Formateo con separador de miles con punto (`.`), e.g., `2.798.309`, mediante `formatNumberWithDots()` de `@/lib`.
- Prohibición: Nunca usar `<input type="number">` para monedas/precios en guaraníes para evitar prefijos como `020000` y falta de legibilidad.

