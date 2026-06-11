# RFC 001: Sistema de Noticias y Publicaciones (Backoffice Admin)

## 1. Contexto y Alcance
Este documento técnico define la arquitectura de frontend para el módulo de Noticias en el panel administrativo (Next.js), utilizando componentes de **shadcn/ui** y **Tailwind CSS**. Permite listar, crear, editar y eliminar noticias interactuando con la API a través de React Query.

## 2. Decisiones Técnicas y Stack
- **Mutaciones y Fetching Cliente:** Se utilizará **React Query** (`@tanstack/react-query`) para manejar las mutaciones (POST, PUT, DELETE) y cualquier _refetch_ necesario en el cliente, aportando un manejo robusto de estados de carga (`isPending`), errores y caché.
- **UI Base:** Construcción estricta sobre **shadcn/ui** y utilidades de **Tailwind CSS**.
- **Editor Rich Text:** Se utilizará **Tiptap** por su arquitectura _headless_, lo cual permite aplicar estilos 100% personalizados con Tailwind CSS para que encajen perfectamente en el ecosistema visual de Shadcn.

## 3. Propuesta de Arquitectura: Rutas y Renderizado
El proyecto utiliza el **App Router** de Next.js.

- `/admin/noticias` (**Server Component**): Listado del dashboard. Fetch inicial en el servidor para SEO/Performance. Los componentes hijos usarán React Query para manejar el filtrado asíncrono sin recargar la página.
- `/admin/noticias/crear` (**Client Component**): Formulario interactivo. Utiliza React Hook Form + Zod, Tabs de Shadcn para separar idiomas, y Tiptap para el texto enriquecido.
- `/admin/noticias/[id]/editar` (**Server -> Client**): El Server Component obtiene los datos de la noticia por ID en el servidor y los inyecta como `initialData` en React Query o como defaults directamente al formulario (Client Component).

## 4. Árbol de Jerarquía de Componentes

```mermaid
graph TD;
    A[Rutas APP Router] --> B{/admin/noticias};
    
    B --> C[NoticiasListPage - Server];
    C --> D[NoticiasDataTable - Client];
    D --> E[DataTable - Shadcn];
    D --> F[FiltroCategorias - Select Shadcn];
    D --> G[ActionDropdown - DropdownMenu Shadcn];
    
    A --> H{/admin/noticias/crear o editar};
    H --> I[NoticiaFormPage - Client];
    I --> J[Formulario Base - React Hook Form + Shadcn];
    J --> K[Campos Comunes: Input, Select, Switch];
    J --> L[Tabs - Shadcn ES/EN];
    L --> M[TabPanel Español];
    M --> N[TiptapEditor ES];
    L --> O[TabPanel Inglés];
    O --> P[TiptapEditor EN];
    J --> Q[Botones de Acción - Button Shadcn];
```

## 5. Estructura de Interfaces (TypeScript) y Props

```typescript
export enum CategoriaNoticia {
  NOTICIA = 'NOTICIA',
  COMUNICADO = 'COMUNICADO',
  EVENTO_SOCIO = 'EVENTO_SOCIO',
}

export enum EstadoNoticia {
  BORRADOR = 'BORRADOR',
  PUBLICADO = 'PUBLICADO',
}

export interface INoticia {
  id: string;
  slug_es: string;
  slug_en: string;
  titulo_es: string;
  titulo_en: string;
  resumen_es: string;
  resumen_en: string;
  contenido_es: string; // HTML originado de Tiptap
  contenido_en: string; // HTML originado de Tiptap
  imagen_portada: string;
  categoria: CategoriaNoticia;
  estado: EstadoNoticia;
  fecha_creacion: string;
  fecha_actualizacion: string;
}

// Interfaz para el Payload DTO de Formulario
export interface INoticiaFormValues {
  titulo_es: string;
  titulo_en: string;
  resumen_es: string;
  resumen_en: string;
  contenido_es: string;
  contenido_en: string;
  imagen_portada: string;
  categoria: CategoriaNoticia | '';
  estado: EstadoNoticia;
}
```

## 6. Estrategia de Fetching y Gestión de Estado

### Mutaciones con React Query
Las acciones de crear, editar y eliminar se gestionarán a través de Custom Hooks que envuelven `useMutation`:
- `useCreateNoticiaMutation()`
- `useUpdateNoticiaMutation()`
- `useDeleteNoticiaMutation()`

Al finalizar una mutación con éxito (HTTP 20X), React Query invalidará la query clave (`['noticias']`) para forzar un refresco de la tabla `NoticiasDataTable`, manteniendo la UI sincronizada de forma reactiva.

### Manejo de Formularios y Zod
- **React Hook Form con componentes Shadcn:** Usaremos los componentes `<Form>`, `<FormField>`, `<FormItem>` provistos por Shadcn UI.
- La validación mediante `zodResolver` implementará una **lógica condicional estricta**: Si el campo `estado` se define como `PUBLICADO`, Zod pasará a exigir obligatoriamente todos los campos de texto e imagen tanto en Inglés como Español. En estado `BORRADOR`, las reglas serán más laxas para permitir guardados parciales.
