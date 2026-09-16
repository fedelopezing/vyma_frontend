# 🚀 Guía Práctica: Cómo Utilizar los Workflows de Diseño en Vyma SaaS

Este documento explica paso a paso cómo ejecutar y aprovechar los **5 Workflows de Diseño** recién configurados en `.agents/workflows/`, utilizando ejemplos 100% reales adaptados al proyecto **Vyma SaaS** (Next.js 15, React 19, Tailwind CSS, shadcn/ui, arquitectura multi-tenant con empresas y roles).

---

## 📑 Resumen de Comandos y Agentes

| Comando Slash            | Agente / Rol                      | Casos de Uso Frecuentes en Vyma SaaS                                                         |
| :----------------------- | :-------------------------------- | :------------------------------------------------------------------------------------------- |
| **`/brand-architect`**   | Arquitecto de Marca y Tokens      | Definir guías de estilo, tokens HSL para Dark Mode y auditar colores hardcodeados en la app. |
| **`/art-director`**      | Director de Arte UI/UX            | Diseñar la estético Bento Grid/Glassmorphism para dashboards y generar `MASTER.md`.          |
| **`/ui-craft-engineer`** | Ingeniero Frontend UI             | Codificar y refactorizar componentes Next.js 15 (Sidebar, Tablas, Modales) con shadcn/ui.    |
| **`/creative-assets`**   | Especialista en Activos Creativos | Crear el logo de Vyma, banderas OpenGraph, banners de marketing e iconos SVG dinámicos.      |
| **`/slide-strategist`**  | Estratega de Presentaciones       | Generar Pitch Decks en HTML5 con Chart.js para presentar Vyma SaaS a inversores o clientes.  |

---

## 1️⃣ Workflow: `/brand-architect` (Arquitecto de Marca y Tokens)

### 🎯 Propósito en Vyma SaaS

Establecer la identidad corporativa de Vyma (paleta de colores primaria, fuentes como Inter/Outfit, escalas de grises neutros y radios de borde), sincronizar el archivo `docs/brand-guidelines.md` hacia `assets/design-tokens.css` / `json` y auditar que ningún componente del frontend tenga colores hardcodeados en Tailwind (ej. `bg-[#6366f1]`).

### 💬 Ejemplo de Instrucción para la IA

```text
/brand-architect

Define las variables HSL de la marca Vyma para el tema oscuro y claro. La marca debe proyectar seguridad enterprise, tecnología moderna y elegancia con un tono primario violeta/índigo (Primary HSL 243 75% 59%). Genera los tokens semánticos y sincroniza los tokens CSS.
```

### ⚡ Pasos y Comandos que Ejecutará el Agente:

1. **Actualizar la guía de marca:** Edita o valida `docs/brand-guidelines.md`.
2. **Sincronizar tokens:**
   ```bash
   node .agents/skills/brand/scripts/sync-brand-to-tokens.cjs
   ```
3. **Auditar el código en `src/`:**
   ```bash
   node .agents/skills/design-system/scripts/validate-tokens.cjs --dir src/
   ```

---

## 2️⃣ Workflow: `/art-director` (Director de Arte UI/UX)

### 🎯 Propósito en Vyma SaaS

Tomar requerimientos funcionales de una nueva pantalla (por ejemplo, la vista del Dashboard Principal de Métricas Multi-empresa o la vista de Configuración de Roles `/admin/roles`) y definir la dirección estético, paleta, componentes y reglas de experiencia de usuario generando un archivo de diseño persistente.

### 💬 Ejemplo de Instrucción para la IA

```text
/art-director

Necesitamos diseñar la pantalla de Dashboard Principal para Vyma SaaS. Debe ser un Bento Grid con densidad de información media-alta, modo oscuro por defecto, tarjetas de métricas clave (MRR, Usuarios Activos, Empresas Registradas) con micro-animaciones discretas y gráficos de tendencia. Genera el sistema de diseño persistente para la app.
```

### ⚡ Pasos y Comandos que Ejecutará el Agente:

1. **Ejecutar la Inteligencia de Diseño UI/UX:**
   ```bash
   python .agents/skills/ui-ux-pro-max/scripts/search.py "saas analytics dashboard bento grid dark mode" --design-system --persist -p "Vyma SaaS"
   ```
2. **Ajustar densidad y animaciones (opcional):**
   ```bash
   python .agents/skills/ui-ux-pro-max/scripts/search.py "dashboard" --design-system --variance 6 --motion 5 --density 7
   ```
3. **Resultado generado:** `design-system/MASTER.md` con todas las especificaciones de layout, bordes, sombras y contrastes WCAG para Vyma.

---

## 3️⃣ Workflow: `/ui-craft-engineer` (Ingeniero Frontend UI)

### 🎯 Propósito en Vyma SaaS

Construir o refactorizar código en React 19 / Next.js 15 (usando Tailwind CSS, `shadcn/ui`, y Lucide/Solar Icons) respetando estrictamente el archivo `MASTER.md` y los tokens semánticos del sistema.

### 💬 Ejemplo de Instrucción para la IA

```text
/ui-craft-engineer

Refactoriza la barra lateral `src/components/sidebar/app-sidebar.tsx` de Vyma. Asegura que utilice los componentes de shadcn/ui (`Collapsible`, `DropdownMenu`, `Avatar`), respete las variables semánticas `bg-sidebar` y `text-sidebar-foreground`, agregue estilos explícitos para hover/active/focus-visible, y permita cambiar fluidamente de empresa activa (`user_companies`).
```

### ⚡ Pasos y Comandos que Ejecutará el Agente:

1. **Añadir componentes base de shadcn si faltan:**
   ```bash
   python .agents/skills/ui-styling/scripts/shadcn_add.py avatar dropdown-menu collapsible tooltip
   ```
2. **Implementar el código TSX:**
   - Garantizar el uso de clases semánticas (`bg-primary`, `hover:bg-accent`, `text-muted-foreground`).
   - Aplicar la clase de transición `transition-all duration-200 ease-in-out`.
   - Reemplazar imágenes HTML por `<Image>` de `next/image`.
   - Utilizar componentes hoja (_leaf components_) en `_components/` cuando requiera estado de cliente (`'use client'`).

---

## 4️⃣ Workflow: `/creative-assets` (Especialista en Activos Creativos)

### 🎯 Propósito en Vyma SaaS

Generar logotipos vectoriales, imágenes promocionales OpenGraph para redes sociales (`1200x630`), favicons, mockups de marca e iconos SVG personalizados para las distintas funciones del SaaS (ej. icono de Multi-tenant, icono de Roles/Permisos).

### 💬 Ejemplo de Instrucción para la IA

```text
/creative-assets

Genera una imagen de vista previa OpenGraph (1200x630px) para promocionar Vyma SaaS en Twitter/LinkedIn. Debe incluir el logo de Vyma, el slogan 'La plataforma multi-empresa para gestión inteligente', una ilustración de interfaz con efecto Glassmorphism y la paleta de colores oficial.
```

### ⚡ Pasos y Comandos que Ejecutará el Agente:

1. **Generar el logo o recurso SVG inicial con IA:**
   ```bash
   python .agents/skills/design/scripts/logo/generate.py --brand "Vyma" --style minimalist --industry tech
   ```
2. **Generar un pack de iconos SVG para navegación (ej. empresas, permisos, métricas):**
   ```bash
   python .agents/skills/design/scripts/icon/generate.py --prompt "building organization hierarchy" --style outlined --sizes "24,32"
   ```
3. **Construir el banner HTML/CSS y exportarlo a PNG:**
   - Diseña `assets/banners/opengraph-vyma.html`.
   - Genera el fondo/patrón con Gemini Flash/Pro.
   - Captura el PNG listo para producción en `assets/banners/vyma-og-1200x630.png`.

---

## 5️⃣ Workflow: `/slide-strategist` (Estratega de Presentaciones y Pitch Decks)

### 🎯 Propósito en Vyma SaaS

Crear presentaciones ejecutivas e interactivas en HTML5 (para demostraciones a clientes Enterprise, onboarding de usuarios o Pitch Decks de inversión de Vyma SaaS) con gráficos dinámicos en Chart.js y navegación por teclado.

### 💬 Ejemplo de Instrucción para la IA

```text
/slide-strategist

Crea un Pitch Deck de 8 diapositivas en HTML5 para Vyma SaaS. Debe incluir:
1. Diapositiva de portada (Headline atractivo + branding Vyma).
2. El Problema (Caos en la gestión multi-empresa y permisos inconsistentes).
3. La Solución (Vyma SaaS: plataforma centralizada con seguridad por roles).
4. Métricas / Tracción (Gráfico de líneas con Chart.js del crecimiento de MRR).
5. Modelo de Negocio (Tabla de planes Starter, Pro, Enterprise).
6. Call To Action para agendar una Demo.
```

### ⚡ Pasos y Comandos que Ejecutará el Agente:

1. **Buscar estrategias y fórmulas de copywriting:**
   ```bash
   python .agents/skills/design-system/scripts/search-slides.py "investor pitch deck saas"
   ```
2. **Construir el archivo HTML de la presentación:**
   - Importa `assets/design-tokens.css` y la librería `Chart.js`.
   - Añade eventos JS de teclado (Flecha izquierda / Flecha derecha) y barra de progreso.
3. **Validar la presentación:**
   ```bash
   python .agents/skills/design-system/scripts/slide-token-validator.py vyma-pitch-deck.html
   ```

---

## 🔄 Flujo Completo Recomendado para Nuevas Funcionalidades en Vyma

Cuando vayas a crear un nuevo módulo (ejemplo: **Módulo de Auditoría de Logs de Empresa**):

1. **`/brand-architect`** → Verifica que las categorías de logs tengan colores semánticos definidos (`info`, `warning`, `danger`, `success`).
2. **`/art-director`** → Define el diseño visual del historial de auditoría (`search.py "audit log table timeline dark mode"`).
3. **`/ui-craft-engineer`** → Implementa la tabla accesible usando TanStack Table, los modales de detalle de log con `shadcn/ui` y los componentes de filtro responsivos.
4. **`/creative-assets`** → Crea los iconos SVG específicos para acciones de logs (ej. `log-export`, `filter-shield`).
