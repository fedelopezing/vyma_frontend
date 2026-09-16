---
name: develop-module
description: Implementa un módulo del admin Next.js capa por capa siguiendo el RFC aprobado.
---

# Workflow: `/develop-module` — Implementación de Módulo Admin (Next.js)

Este workflow asiste al agente adoptando el rol de **Frontend Developer** y **Frontend Tech Lead** para implementar un módulo del admin panel capa por capa.

- **Comando:** `/develop-module`
- **Prerequisito:** RFC aprobado en `docs/RFCs/`.

---

## 📋 Instrucciones para el Agente

### Fase 1: Lectura del RFC

1. Lee el RFC del módulo admin.
2. Extrae el plan de implementación (tareas ordenadas).
3. Lee `CONSTITUTION.md` secciones 5 (RSC) y 7 (Data Fetching) para reglas clave.

---

### Fase 2: Tipos y Contratos

```typescript
// src/@core/types/[feature].ts
export interface Feature {
  id: string;
  title: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
```

```typescript
// src/app/(protected)/[module]/_types/index.ts
import { z } from 'zod';

export const FeatureSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  slug: z.string().min(1).max(255),
  content: z.string().min(10),
});

export type FeatureFormData = z.infer<typeof FeatureSchema>;
```

---

### Fase 3: Server Actions

```typescript
// src/app/(protected)/[module]/_actions/create-feature.ts
'use server';
import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { api } from '@/lib';
import type { FeatureFormData } from '../_types';

export async function createFeature(data: FeatureFormData) {
  try {
    await api.post('/feature', data);
    revalidatePath('/admin/feature');
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    return { error: 'Failed to create feature. Please try again.' };
  }
}
```

---

### Fase 4: React Query Hook

```typescript
// src/app/(protected)/[module]/_hooks/use-feature.ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib';
import type { Feature, PaginatedResponse } from '@/@core';

export function useFeatures(page: number, search?: string) {
  return useQuery<PaginatedResponse<Feature>>({
    queryKey: ['features', page, search],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '20' });
      if (search) params.set('search', search);
      const { data } = await api.get<PaginatedResponse<Feature>>(`/feature?${params}`);
      return data;
    },
    staleTime: 30_000,
  });
}
```

---

### Fase 5: Componentes Client

#### Tabla

```tsx
// src/app/(protected)/[module]/_components/FeatureTable.tsx
'use client';
import { useFeatures } from '../_hooks/use-feature';

interface FeatureTableProps {
  initialPage?: number;
}

export function FeatureTable({ initialPage = 1 }: FeatureTableProps) {
  const { data, isLoading, error } = useFeatures(initialPage);

  if (isLoading) return <FeatureTableSkeleton />;
  if (error) return <div>Error loading features</div>;

  return (
    <table className="w-full">
      <thead>
        <tr>
          <th>Title</th>
          <th>Slug</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {data?.data.map((feature) => (
          <tr key={feature.id}>
            <td>{feature.title}</td>
            <td>{feature.slug}</td>
            <td>{/* Edit / Delete buttons */}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

#### Formulario con React Hook Form + Zod

```tsx
// src/app/(protected)/[module]/_components/FeatureForm.tsx
'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FeatureSchema, type FeatureFormData } from '../_types';
import { createFeature } from '../_actions/create-feature';

interface FeatureFormProps {
  defaultValues?: Partial<FeatureFormData>;
  featureId?: string;
}

export function FeatureForm({ defaultValues, featureId }: FeatureFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FeatureFormData>({
    resolver: zodResolver(FeatureSchema),
    defaultValues,
  });

  const onSubmit = async (data: FeatureFormData) => {
    const result = featureId
      ? await updateFeature(featureId, data)
      : await createFeature(data);
    if (result.error) toast.error(result.error);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label htmlFor="title">Title</label>
        <input id="title" {...register('title')} />
        {errors.title && <p className="text-red-500">{errors.title.message}</p>}
      </div>
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}
```

---

### Fase 6: Páginas (RSC)

```tsx
// src/app/(protected)/[module]/page.tsx
import { api } from '@/lib';
import type { PaginatedResponse, Feature } from '@/@core';
import { FeatureTable } from './_components/FeatureTable';
import Link from 'next/link';

export default async function FeaturePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const currentPage = Number(page ?? 1);

  return (
    <main className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Features</h1>
        <Link href="/admin/feature/new">
          <button>New Feature</button>
        </Link>
      </div>
      <FeatureTable initialPage={currentPage} />
    </main>
  );
}
```

---

### Fase 7: Verificación

1. `npm run build` → cero errores TypeScript.
2. Verificar que todas las rutas cargan sin error en dev.
3. Probar flujo completo: crear → listar → editar → eliminar.
4. Informar al usuario archivos creados y próximo paso.
