---
name: create-rfc
description: Genera el RFC técnico para un nuevo módulo del admin Next.js, partiendo de un PRD aprobado.
---

# Workflow: `/create-rfc` — Generación de RFC Técnico (Next.js Admin)

Este workflow asiste al agente adoptando el rol de **Frontend Tech Lead** para diseñar y documentar el RFC de un nuevo módulo del panel admin.

- **Comando:** `/create-rfc`
- **Prerequisito:** PRD aprobado.

---

## 📋 Instrucciones para el Agente

### Fase 1: Lectura del PRD

1. Lee el PRD de `docs/PRDs/`.
2. Extrae la sección "Impacto por Proyecto → Admin (Next.js)".
3. Identifica:
   - Endpoints del backend que se consumirán.
   - Permisos de acceso (roles).
   - Funcionalidades CRUD requeridas.
   - Si hay editor de contenido enriquecido.
   - Si hay upload de imágenes/archivos.

---

### Fase 2: Preguntas Técnicas al Usuario

Antes de diseñar, aclara:
1. ¿Quién puede acceder? (Admin / Manager / Editor)
2. ¿El listado necesita filtros dinámicos en tiempo real?
3. ¿Hay validaciones complejas de formulario?
4. ¿Se requiere vista previa antes de guardar?

---

### Fase 3: Diseño del RFC

#### A. Estructura de Módulo

```
src/app/(protected)/[module]/
├── layout.tsx                     [RSC] — breadcrumbs, module nav
├── page.tsx                       [RSC] — server fetch + render table
├── loading.tsx                    [skeleton]
├── error.tsx                      ['use client'] — reset button
├── [id]/
│   ├── page.tsx                   [RSC] — detail view
│   └── edit/
│       └── page.tsx               [RSC] — edit form wrapper
├── new/
│   └── page.tsx                   [RSC] — create form wrapper
├── _components/
│   ├── [Module]Table.tsx          ['use client'] — sortable table
│   ├── [Module]Form.tsx           ['use client'] — RHF + Zod form
│   └── Delete[Module]Dialog.tsx   ['use client'] — confirm dialog
├── _actions/
│   ├── create-[module].ts         [Server Action]
│   ├── update-[module].ts         [Server Action]
│   └── delete-[module].ts         [Server Action]
├── _hooks/
│   └── use-[module].ts            [React Query hook]
└── _types/
    └── index.ts                   [Zod schema + types]
```

#### B. Zod Schema

```typescript
// _types/index.ts
import { z } from 'zod';

export const [Module]Schema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  slug: z.string().min(1).max(255).regex(/^[a-z0-9-]+$/, 'Only lowercase letters, numbers and hyphens'),
  content: z.string().min(10, 'Content is too short'),
  // ... other fields
});

export type [Module]FormData = z.infer<typeof [Module]Schema>;
```

#### C. API Endpoints Consumidos

| Endpoint | Método | Estrategia | Componente |
|:---|:---|:---|:---|
| `/[feature]` | GET | RSC fetch | `page.tsx` |
| `/[feature]/:id` | GET | RSC fetch | `[id]/page.tsx` |
| `/[feature]` | POST | Server Action | `_actions/create.ts` |
| `/[feature]/:id` | PUT | Server Action | `_actions/update.ts` |
| `/[feature]/:id` | DELETE | Server Action | `_actions/delete.ts` |

#### D. Tipos en @core

```typescript
// src/@core/types/[feature].ts
export interface [Feature] {
  id: string;
  title: string;
  slug: string;
  // ... mirror NestJS response DTO
}
```

---

### Fase 4: Plan de Implementación

```markdown
### Tarea 1: Tipos y Contratos
- [ ] `src/@core/types/[feature].ts`
- [ ] `src/app/(protected)/[module]/_types/index.ts` — Zod schema

### Tarea 2: Server Actions
- [ ] `_actions/create-[module].ts`
- [ ] `_actions/update-[module].ts`
- [ ] `_actions/delete-[module].ts`

### Tarea 3: Componentes Client
- [ ] `_components/[Module]Table.tsx`
- [ ] `_components/[Module]Form.tsx`
- [ ] `_components/Delete[Module]Dialog.tsx`

### Tarea 4: Páginas (RSC)
- [ ] `page.tsx` — listado
- [ ] `[id]/page.tsx` — detalle
- [ ] `new/page.tsx` — crear
- [ ] `[id]/edit/page.tsx` — editar

### Tarea 5: React Query Hook
- [ ] `_hooks/use-[module].ts`
```

---

### Fase 5: Escritura y Entrega

Escribe el RFC en `docs/RFCs/RFC-[NNN]-admin-[feature].md`.

Informa ruta del RFC y próximo paso: `/develop-module`.
