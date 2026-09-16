# RFC-001: Admin News Module (Creador de Noticias)

Este documento detalla la propuesta técnica para implementar el módulo de Noticias en el panel administrativo (Next.js), cumpliendo con los lineamientos del PRD-02 y el diseño arquitectónico del backend, y respondiendo a los roles de Art Director y UI Craft Engineer.

## Diseño Visual y Experiencia de Usuario (UI/UX)

- **Estética:** Se proponen estilos visuales "Premium" enfocados en la productividad, usando una estética limpia, posiblemente con layout asimétrico y sin bordes de grilla pesados ("No-Line").
- **Componentes:** Uso exclusivo de `shadcn/ui` junto a tokens semánticos (sin clases arbitrarias). Inclusión de micro-interacciones (hover, focus-visible) fluidas en botones, inputs y filas de la tabla.
- **i18n UI:** Para resolver la complejidad de manejar dos idiomas de forma concurrente, el formulario implementará una UI dividida (Tabs o Side-by-Side) que distinga claramente el contexto en Español e Inglés.
- **Editor Enriquecido:** Implementación de un editor de texto WYSIWYG robusto (e.g. TipTap) que permita formatos de Título, Subtítulo, Negritas y Listas, generando HTML limpio listo para guardarse en la base de datos.

## Estructura de Módulo

```
src/app/(protected)/news/
├── layout.tsx                     [RSC] — breadcrumbs, module nav
├── page.tsx                       [RSC] — server fetch + render table
├── loading.tsx                    [skeleton]
├── error.tsx                      ['use client'] — reset button
├── [id]/
│   ├── page.tsx                   [RSC] — detail view (read-only)
│   └── edit/
│       └── page.tsx               [RSC] — edit form wrapper
├── new/
│   └── page.tsx                   [RSC] — create form wrapper
├── _components/
│   ├── NewsTable.tsx              ['use client'] — sortable table con shadcn
│   ├── NewsForm.tsx               ['use client'] — RHF + Zod form (tabs ES/EN)
│   ├── RichTextEditor.tsx         ['use client'] — TipTap editor
│   └── DeleteNewsDialog.tsx       ['use client'] — confirm dialog
├── _actions/
│   ├── create-news.ts             [Server Action]
│   ├── update-news.ts             [Server Action]
│   └── delete-news.ts             [Server Action]
├── _hooks/
│   └── use-news.ts                [React Query / Custom hook]
└── _types/
    └── index.ts                   [Zod schema + types]
```

## Zod Schema & Tipos (@core)

```typescript
// src/@core/types/news.ts
export enum NewsCategory {
  NOTICIA = "NOTICIA",
  COMUNICADO = "COMUNICADO",
  EVENTO_SOCIO = "EVENTO_SOCIO",
}

export enum NewsStatus {
  BORRADOR = "BORRADOR",
  PUBLICADO = "PUBLICADO",
}

export interface News {
  id: string;
  slugEs: string;
  slugEn: string;
  tituloEs: string;
  tituloEn: string | null;
  resumenEs: string;
  resumenEn: string | null;
  contenidoEs: string;
  contenidoEn: string | null;
  imagenPortada: string;
  categoria: NewsCategory;
  estado: NewsStatus;
}
```

```typescript
// src/app/(protected)/news/_types/index.ts
import { z } from "zod";
import { NewsCategory, NewsStatus } from "@/@core/types/news";

export const NewsSchema = z
  .object({
    tituloEs: z.string().min(1, "Obligatorio").max(255),
    resumenEs: z.string().min(1, "Obligatorio"),
    contenidoEs: z.string().min(1, "Obligatorio"),
    imagenPortada: z.string().url("Debe ser una URL válida"),
    categoria: z.nativeEnum(NewsCategory),
    estado: z.nativeEnum(NewsStatus),
    tituloEn: z.string().max(255).optional(),
    resumenEn: z.string().optional(),
    contenidoEn: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.estado === NewsStatus.PUBLICADO) {
      if (!data.tituloEn || data.tituloEn.trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Requerido al publicar",
          path: ["tituloEn"],
        });
      }
      if (!data.resumenEn || data.resumenEn.trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Requerido al publicar",
          path: ["resumenEn"],
        });
      }
      if (!data.contenidoEn || data.contenidoEn.trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Requerido al publicar",
          path: ["contenidoEn"],
        });
      }
    }
  });

export type NewsFormData = z.infer<typeof NewsSchema>;
```

## Endpoints Consumidos (Backend)

| Endpoint             | Método | Estrategia                   | Componente / Archivo       |
| :------------------- | :----- | :--------------------------- | :------------------------- |
| `/api/v1/news/admin` | GET    | RSC fetch                    | `news/page.tsx`            |
| `/api/v1/news/:slug` | GET    | RSC fetch                    | `news/[id]/page.tsx`       |
| `/api/v1/news`       | POST   | Server Action                | `_actions/create-news.ts`  |
| `/api/v1/news/:id`   | PUT    | Server Action                | `_actions/update-news.ts`  |
| `/api/v1/news/:id`   | DELETE | Server Action                | `_actions/delete-news.ts`  |
| `/api/v1/media`      | POST   | Server Action / Client Fetch | `_actions/upload-media.ts` |

## Plan de Implementación

### Tarea 1: Tipos y Contratos

- [ ] `src/@core/types/news.ts`
- [ ] `src/app/(protected)/news/_types/index.ts` — Zod schema

### Tarea 2: Server Actions

- [ ] `_actions/create-news.ts`
- [ ] `_actions/update-news.ts`
- [ ] `_actions/delete-news.ts`

### Tarea 3: Componentes Client (UI Craft Engineer)

- [ ] `_components/RichTextEditor.tsx` (TipTap)
- [ ] `_components/NewsTable.tsx`
- [ ] `_components/NewsForm.tsx` (Tabs ES/EN)
- [ ] `_components/DeleteNewsDialog.tsx`

### Tarea 4: Páginas (RSC)

- [ ] `page.tsx` — listado
- [ ] `[id]/page.tsx` — detalle (read-only)
- [ ] `new/page.tsx` — crear
- [ ] `[id]/edit/page.tsx` — editar

### Tarea 5: Integración

- [ ] Conectar Server Actions al formulario y testear validaciones.
- [ ] Verificar estética premium y micro-interacciones (Art Director).
