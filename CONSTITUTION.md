# Constitución del Proyecto (Vyma Frontend)

Esta constitución establece las directrices, estándares de codificación, convenciones de arquitectura y mejores prácticas para el desarrollo de la aplicación frontend de **Vyma** (Next.js 15.1.6). Es de lectura obligatoria y aplicación estricta tanto para desarrolladores humanos como para asistentes de IA que colaboren en el repositorio.

---

## 1. Stack Tecnológico Principal

- **Framework:** Next.js 15.1.6 (App Router)
- **Biblioteca de Interfaz:** React 19.0.0
- **Lenguaje:** TypeScript
- **Estilos:** Tailwind CSS v3.4.1 (con `tailwind-merge`, `clsx` y `tailwindcss-animate`)
- **Componentes de UI:** Shadcn/UI (Estilo "New York", variables CSS, color base "neutral", set de iconos Lucide)
- **Cliente HTTP:** Axios (instancia global configurable en `src/lib/axios.ts`)
- **Estado y Fetching del Cliente:** TanStack React Query v5.67.3
- **Manejo de Formularios:** React Hook Form + Zod (para validación de esquemas)
- **Autenticación:** NextAuth.js v5 (Beta 25) + Iron Session v8.0.4
- **Iconografía Adicional:** Solar Icon Set (`solar-icon-set`) e Iconify (`@iconify/react`)
- **Alertas / Notificaciones:** React Toastify

---

## 2. Estructura General del Proyecto (`src/`)

El código fuente se organiza siguiendo una arquitectura limpia dividida en infraestructura global/compartida y módulos de negocio autocontenidos:

```
src/
├── @core/               # Capa global de integración de APIs, acciones globales y configuraciones del dominio
│   ├── actions/         # Funciones asíncronas para comunicación directa con APIs (ej. auth.actions.ts)
│   ├── config/          # Configuraciones específicas de dominios globales (ej. auth.config.ts)
│   ├── types/           # Tipos globales del negocio y esquemas de validación (Zod)
│   └── index.ts         # Punto de exportación unificado del Core
│
├── components/          # Componentes visuales genéricos y altamente reutilizables (ej. botones base, diálogos)
│   ├── ui/              # Componentes de Shadcn/UI instalados
│   └── ...              # Otros componentes globales compartidos
│
├── contexts/            # Proveedores de contexto de React globales (ej. breadcrumb-context.tsx)
│
├── hooks/               # Custom hooks reutilizables globalmente (ej. use-mobile.tsx, service.tsx)
│
├── lib/                 # Utilidades comunes, wrappers de librerías y configuraciones (ej. axios.ts, auth.ts)
│
├── types/               # Definiciones TypeScript de propósito general o técnico
│
└── app/                 # Capa de ruteo de Next.js (App Router) y módulos de negocio estructurados
```

---

## 3. Estructura de Módulos y Convenciones en `src/app/`

Para mantener el enrutamiento limpio y escalable, las páginas y módulos se organizan de forma autocontenida usando **carpetas privadas** (prefijo `_`) para co-localizar el código que no debe ser expuesto como ruta pública.

### Estructura de ejemplo para un módulo (`dashboard` o `noticias`)

```
src/app/dashboard/
├── layout.tsx             # Layout del módulo
├── page.tsx               # Vista principal del módulo (Server Component por defecto)
├── loading.tsx            # Pantalla de carga (Suspense boundary automático)
├── error.tsx              # Control de errores a nivel de módulo (Client Component)
│
├── _components/           # Componentes visuales exclusivos de este módulo
│   ├── StatCard.tsx       # Componente de UI secundario
│   └── AnalyticsChart.tsx # Componente interactivo cliente ('use client')
│
├── _actions/              # Server Actions y funciones de datos del servidor para el módulo
│   └── updateProfile.ts
│
├── _metadata/             # Generadores de Metadata y objetos estáticos para SEO/Títulos de páginas
│   └── dashboard.metadata.ts
│
├── _hooks/                # Custom hooks específicos de la lógica del módulo
│   └── useDashboardData.ts
│
├── _types/                # Definiciones de tipo y esquemas Zod exclusivos del módulo
│   └── index.ts
│
└── _lib/                  # Validaciones, helpers y utilidades locales
    └── helpers.ts
```

---

## 4. Convenciones de Nombres y Estilo de Código

### 4.1. Nombres de Archivos y Carpetas

- **Carpetas de Rutas:** Siempre en minúsculas y usando `kebab-case` para rutas compuestas (ej. `app/admin-settings/page.tsx`).
- **Carpetas Privadas:** Prefijadas con guion bajo (`_components`, `_actions`, `_hooks`, etc.) para excluirlas del ruteo.
- **Componentes React:** `PascalCase` (ej. `StatCard.tsx`, `SidebarWrapper.tsx`).
- **Hooks:** `camelCase` empezando con `use` (ej. `useServices.ts`, `useDashboardData.ts`).
- **Archivos de Lógica/Servicios/Acciones:** `camelCase` o `kebab-case` según el contexto (ej. `axios.ts`, `auth.actions.ts`).

### 4.2. Tipado y TypeScript

- Evitar el uso de `any` a toda costa. Definir interfaces o tipos explícitos para respuestas de APIs, payloads y estados.
- Los esquemas Zod deben llevar el sufijo `Schema` (ej. `LoginSchema`) y sus tipos inferidos el sufijo `FormData` o `Type` (ej. `LoginFormData = z.infer<typeof LoginSchema>`).
- Exportar los tipos comunes y del negocio a través de `@core` o desde la carpeta `types` correspondiente.

---

## 5. React Server Components (RSC) y Client Components (`'use client'`)

Para maximizar el rendimiento y el SEO de la aplicación, seguimos un enfoque híbrido estricto:

1. **RSC por defecto:** Todas las páginas (`page.tsx`) y layouts (`layout.tsx`) deben ser Server Components. No deben incluir `'use client'` a menos que sea estrictamente inevitable.
2. **Data Fetching inicial:** Debe realizarse directamente en los RSC (por ejemplo, llamando a funciones de servidor o APIs externas) para evitar cascadas de carga en el cliente.
3. **Límites de Client Components:** Se añade `'use client'` únicamente a los componentes hoja (_leaf components_) que requieran:
   - Estado local de React (`useState`, `useReducer`).
   - Efectos colaterales (`useEffect`, `useLayoutEffect`).
   - APIs exclusivas del navegador (ej. `window`, `localStorage`, etc.).
   - Interactividad directa (eventos `onClick`, `onChange`, etc.).
   - Uso de hooks específicos de cliente como `useSearchParams` o `useForm`.
4. **Co-localización:** Los componentes marcados con `'use client'` deben ser tan pequeños como sea posible y guardarse dentro de la carpeta `_components/` local del módulo.

---

## 6. Patrones Asíncronos de Next.js 15+

Next.js 15 introduce APIs asíncronas para el manejo de parámetros y contextos de solicitud. Se deben seguir las siguientes reglas:

### 6.1. Params y SearchParams Asíncronos

Tanto `params` como `searchParams` en páginas, layouts y controladores de ruta son **Promesas** y deben ser esperados antes de leer sus propiedades.

_Ejemplo en Server Component / Page:_

```tsx
type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ query?: string }>;
};

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  const { query } = await searchParams;

  return (
    <div>
      Post: {slug} - Query: {query}
    </div>
  );
}
```

_Ejemplo en Componente Síncrono (Cliente) usando `use` de React:_

```tsx
import { use } from "react";

type Props = { params: Promise<{ id: string }> };

export default function DetailComponent({ params }: Props) {
  const { id } = use(params); // Desenvuelve la promesa síncronamente en el cliente
  return <div>ID: {id}</div>;
}
```

### 6.2. Headers y Cookies Asíncronas

Las funciones `cookies()` y `headers()` de `next/headers` deben ser esperadas asíncronamente:

```tsx
import { cookies, headers } from "next/headers";

export default async function ServerComponent() {
  const cookieStore = await cookies();
  const headersList = await headers();

  const token = cookieStore.get("token");
  const userAgent = headersList.get("user-agent");
}
```

---

## 7. Estrategia de Data Fetching y Mutaciones

### 7.1. Lectura de Datos (GET)

- **RSC (Recomendado para carga inicial):** Realizar la llamada HTTP/API directamente en el Server Component y pasar los datos a los componentes hijos.
- **Client Components (React Query):** Para interactividad en cliente, filtros en tiempo real, recargas o estados de carga locales, usar React Query envolviendo los servicios de `@core`.

_Ejemplo de hook de React Query:_

```tsx
import { useQuery } from "@tanstack/react-query";
import { getServices, Service } from "@/@core";

export const useServices = (searchTerm: string) => {
  return useQuery<Service[]>({
    queryKey: ["services", searchTerm],
    queryFn: () => getServices(searchTerm),
    staleTime: 5000, // Datos frescos por 5 segundos
  });
};
```

### 7.2. Mutaciones (POST, PUT, DELETE)

- Toda mutación de datos desde formularios o interacción del usuario debe pasar por **Server Actions** localizados en `_actions/` del módulo o de manera global en `@core/actions`.
- Esto asegura la seguridad, consistencia y permite usar herramientas nativas de React para transiciones y estados pendientes (`useTransition`, `useActionState`).

### 7.3. Cliente HTTP (Axios)

- Usar la instancia exportada de `@/lib` (`api`) para realizar peticiones al backend.
- El cliente tiene configurada la `baseURL` en base a la variable `NEXT_PUBLIC_API_URL`.
- Cuenta con un interceptor automático que inyecta la cabecera `Authorization` obteniendo el token de sesión de NextAuth (`/api/auth/session`), excepto para rutas públicas (`/login`, `/register`).
- Redirecciona automáticamente al usuario a `/login` si detecta una respuesta con estado `401 Unauthorized` en el cliente.

---

## 8. Manejo de Errores y Alertas

### 8.1. Pantallas de Error Estructuradas

- **`error.tsx`:** Debe ser un Client Component colocado a nivel de módulo o de ruta para capturar errores de renderizado o fallos inesperados en esa sección. Debe proveer un botón para reintentar la acción llamando a `reset()`.
- **`global-error.tsx`:** Ubicado en la raíz (`src/app/global-error.tsx`). Debe definir las etiquetas base `<html>` y `<body>`, ya que reemplaza al layout de la aplicación en caso de fallos críticos.
- **`not-found.tsx`:** Pantalla personalizada para errores 404. Se dispara automáticamente al invocar `notFound()` desde `next/navigation`.

### 8.2. Alertas Visuales (Toastify)

- Utilizar `react-toastify` para notificaciones rápidas de éxito o error tras acciones del usuario.
- Evitar alertas del navegador (`alert()`).

### 8.3. Gotcha Crítico: APIs de Navegación de Next.js en bloques `try-catch`

Las APIs de navegación de Next.js (como `redirect()`, `permanentRedirect()`, `notFound()`, `forbidden()`, `unauthorized()`) funcionan lanzando errores internos especiales de Next.js.
**NUNCA** debemos capturar estos errores de forma genérica en un bloque `try-catch` sin relanzarlos, o de lo contrario la navegación fallará.

_Ejemplo Incorrecto:_

```tsx
try {
  // lógica...
  redirect("/dashboard"); // Lanza un error interno de redirección
} catch (error) {
  return { error: "Hubo un error" }; // Captura el error de redirección y evita que Next.js navegue
}
```

_Ejemplo Correcto:_

```tsx
import { unstable_rethrow } from "next/navigation";

try {
  // lógica...
  redirect("/dashboard");
} catch (error) {
  unstable_rethrow(error); // Deja pasar los errores de redirección de Next.js
  return { error: "Hubo un error real en la mutación" };
}
```

---

## 9. Lineamientos de Estilo e Interfaz de Usuario (Aesthetics)

- **Diseño Coherente y Premium:** La aplicación sigue una estética moderna y limpia. Utilizar la paleta de colores basada en variables CSS (`globals.css`) que proporciona Shadcn.
- **Paleta de Colores:** Priorizar el uso de grises neutros sofisticados, fondos oscuros/claros limpios y un color de acento bien definido (primario). Evitar colores planos sin contraste o saturaciones excesivas de paletas básicas.
- **Micro-animaciones:** Los elementos interactivos (botones, enlaces, tarjetas, menús desplegables) deben poseer transiciones suaves en hover y focus (`transition-all duration-200 ease-in-out`).
- **Imágenes:** Utilizar siempre el componente `Image` de `next/image` en lugar de la etiqueta nativa `<img>` para asegurar la optimización de tamaño, formato moderno (WebP) y evitar desplazamientos de diseño (Layout Shift).
- **Tipografía:** Usar fuentes optimizadas mediante `next/font` integradas en el ecosistema de Tailwind CSS.

### 9.1. Regla Mandatoria para Campos y Valores Monetarios / Numéricos

- **Separador de miles obligatorio:** Todos los campos de entrada de moneda, precios o importes (ej: guaraníes `PYG`, salarios mínimos `SMLV`, tarifas de servicios, contratos) deben formatearse en tiempo real con separador de miles con punto (`.`), por ejemplo `2.798.309`.
- **Prohibición de `<input type="number">` para importes monetarios:** Queda estrictamente prohibido utilizar `<input type="number">` para valores monetarios o montos financieros. Este tipo nativo de HTML no admite separadores de miles y genera comportamientos defectuosos como ceros iniciales (`020000`).
- **Patrón Canónico en Formularios:**
  - Usar `<Input type="text" inputMode="numeric" className="font-mono" ... />`.
  - Integrar con `react-hook-form` mediante `<Controller>` utilizando las utilidades canónicas de `@/lib`:
    - `formatNumberWithDots(field.value)` para el atributo `value` del input.
    - `e.target.value.replace(/\D/g, "")` y conversión numérica (`Number(clean)`) en el evento `onChange`.

