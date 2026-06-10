# Convención de Arquitectura y Estructura de Módulos (Next.js App Router)

Esta guía define las reglas oficiales para estructurar nuevos módulos y organizar el código en el proyecto. Su objetivo es asegurar la escalabilidad, mantenibilidad, y un rendimiento óptimo siguiendo las mejores prácticas de Next.js.

---

## 1. Estructura General del Proyecto (`src/`)

El proyecto sigue una arquitectura de capas bien diferenciadas divididas entre la infraestructura global (`@core`, `components`, etc.) y las vistas/rutas del dominio (`app`).

```
src/
├── @core/               # Clientes API, configuraciones globales, utilidades Core
├── components/          # Componentes de UI globales y reutilizables (ej. botones base, inputs)
├── contexts/            # Proveedores de contexto globales (ej. Tema, Auth)
├── hooks/               # Custom hooks reutilizables globalmente
├── types/               # Definiciones y contratos TypeScript globales
└── app/                 # Capa de ruteo y módulos de negocio (Next.js App Router)
```

---

## 2. Estructura Interna de un Módulo (`src/app/...`)

Cada funcionalidad o grupo de páginas bajo `src/app` se organiza de forma modular. Para evitar que archivos internos del módulo se expongan de manera no intencionada en el ruteo público, se utilizan **carpetas privadas** (prefijo `_`).

### Ejemplo de Estructura de Módulo (`dashboard`)

```
src/app/dashboard/
├── layout.tsx             # Layout del módulo
├── page.tsx               # Vista principal del módulo (Server Component por defecto)
├── loading.tsx            # UI de carga (Suspense boundary automático)
├── error.tsx              # Control de errores (Error boundary automático)
│
├── _components/           # Componentes exclusivos del módulo
│   ├── StatCard.tsx       # Componente de UI secundario
│   └── AnalyticsChart.tsx # Componente con interactividad ('use client')
│
├── _actions/              # Server Actions de mutaciones y formularios
│   └── updateProfile.ts
│
├── _hooks/                # Custom hooks específicos de este módulo
│   └── useDashboardData.ts
│
├── _types/                # Tipos y esquemas específicos del módulo
│   └── index.ts
│
└── _lib/                  # Helpers, validaciones o lógica específica
    └── helpers.ts
```

---

## 3. Reglas de Componentes de React y Límites RSC

Para garantizar un rendimiento de primer nivel y evitar problemas de renderizado:

### 3.1. React Server Components (RSC) por defecto
- Todas las páginas (`page.tsx`) y layouts (`layout.tsx`) deben ser **Server Components** por defecto.
- Toda la obtención de datos iniciales (*data fetching*) debe realizarse en Server Components directamente desde la base de datos o el backend para evitar cascadas (*waterfalls*).

### 3.2. Límites con Client Components (`'use client'`)
- Agrega la directiva `'use client'` únicamente en los componentes hoja (*leaf components*) que requieran:
  - Manejo de estado de React (`useState`, `useReducer`).
  - Efectos de ciclo de vida (`useEffect`, `useLayoutEffect`).
  - APIs del navegador (ej. `window`, `localStorage`).
  - Interacciones del usuario (ej. onClick, onChange).
- **Importante:** Mantén los componentes cliente tan pequeños como sea posible y colócalos dentro de la carpeta `_components/` de tu módulo.

---

## 4. Gestión de Datos y Estado

- **Queries (Lectura):** Prefiere Server Components para realizar fetching. Si requieres fetching en cliente o sincronización de estados distribuidos, utiliza **TanStack React Query**.
- **Mutaciones (Escritura):** Toda interacción de modificación de datos (formularios, acciones de botones) debe implementarse mediante **Server Actions** (`src/app/.../_actions/`).
- **Formularios:** Usa **React Hook Form** en conjunto con **Zod** para validación del lado del cliente. Los esquemas de validación deben co-localizarse en `_types/` o `_lib/`.

---

## 5. Checklist para crear un módulo
- [ ] ¿He definido las rutas con `page.tsx` y layouts necesarios?
- [ ] ¿Tengo una UI de carga establecida mediante `loading.tsx`?
- [ ] ¿He manejado los errores correctamente usando `error.tsx`?
- [ ] ¿Los componentes secundarios están co-localizados dentro de `_components/`?
- [ ] ¿He minimizado la presencia de `'use client'` al mínimo necesario?
- [ ] ¿He colocado las mutaciones en `_actions/` usando Server Actions?
