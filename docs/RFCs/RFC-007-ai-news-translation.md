# RFC-007: AI Translation Feature — Traducción Automática con Open Router

**Módulo afectado:** `news` (extensible a `eventos`, `publicidad`)
**Prioridad:** Alta
**Tipo:** Feature / Enhancement
**Número:** RFC-007
**Fecha:** 2026-08-26

---

## 1. Contexto y Motivación

El formulario de creación/edición de noticias ([`NewsForm.tsx`](<file:///c:/Users/fedel/Next/vyma_frontend/src/app/(admin)/news/_components/NewsForm.tsx>)) tiene una UI multilingüe con dos tabs (ES/EN). El contenido en Inglés es completamente manual y opcional, lo que genera fricción operativa cuando el equipo editorial necesita publicar en ambos idiomas.

**Objetivo:** Agregar un botón "Traducir con IA ✨" en el tab de Inglés que, tomando el contenido del tab Español ya cargado, genere automáticamente la traducción de los 3 campos (`tituloEn`, `resumenEn`, `contenidoEn`) usando la API de Open Router con el modelo configurado.

---

## 2. Diseño de la Solución

### 2.1 Flujo del Usuario

```
[Usuario llena tab ES]
         │
         ▼
[Cambia a tab EN]
         │
         ▼
[Hace click en "Traducir con IA ✨"]
         │
         ▼
[Botón muestra spinner + estado "Traduciendo..."]
         │
         ▼
[Server Action llama a Open Router API]
         │
         ▼
[Los 3 campos EN se rellenan automáticamente]
         │
         ▼
[Toast de éxito / error]
```

### 2.2 Reglas de Negocio

- El botón solo se activa si **al menos `tituloEs` y `resumenEs` están completos**.
- Si los campos EN ya tienen contenido, se muestra un **diálogo de confirmación** ("¿Sobrescribir traducción existente?") antes de llamar a la API.
- El `contenidoEs` es HTML (TipTap). El prompt le indica al modelo que mantenga el HTML sin modificarlo, traduciendo solo el texto visible.
- La API Key de Open Router **nunca se expone al cliente** — la llamada ocurre únicamente en un Server Action.

---

## 3. Arquitectura Técnica

### 3.1 Nuevos Archivos

```
src/app/(admin)/news/
├── _actions/
│   └── translate-news.ts         [NEW] Server Action
├── _hooks/
│   └── use-translate-news.ts     [NEW] Custom hook
└── _components/
    └── TranslateButton.tsx        [NEW] Client Component UI
```

```
src/@core/types/
└── ai.types.ts                    [NEW] Tipos OpenRouter compartidos
```

### 3.2 Variables de Entorno Requeridas

```bash
# .env.local
OPEN_ROUTER_API_KEY="sk-or-v1-..."
OPEN_ROUTER_MODEL="google/gemma-3-27b-it:free"   # configurable
```

> **Nota de seguridad:** `OPEN_ROUTER_API_KEY` es una variable de entorno de servidor (sin prefijo `NEXT_PUBLIC_`). Nunca se serializa al bundle del cliente.

---

## 4. Contrato de Types (`src/@core/types/ai.types.ts`)

```typescript
export interface TranslateNewsPayload {
  tituloEs: string;
  resumenEs: string;
  contenidoEs: string; // raw HTML de TipTap
}

export interface TranslateNewsResult {
  tituloEn: string;
  resumenEn: string;
  contenidoEn: string; // HTML traducido, tags preservados
}

export type TranslateActionResult =
  { success: true; data: TranslateNewsResult } | { success: false; error: string };
```

---

## 5. Server Action (`_actions/translate-news.ts`)

```typescript
"use server";

import type { TranslateNewsPayload, TranslateActionResult } from "@/@core/types/ai.types";

const OPEN_ROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

const TRANSLATION_PROMPT = (payload: TranslateNewsPayload) => `
You are a professional news translator from Spanish to English.

Translate the following news content. IMPORTANT RULES:
1. Preserve all HTML tags exactly as they are — only translate the visible text.
2. Return ONLY a valid JSON object with keys: "tituloEn", "resumenEn", "contenidoEn".
3. Do not add any markdown code fences or extra text.

--- INPUT ---
Title (ES): ${payload.tituloEs}
Summary (ES): ${payload.resumenEs}
Content (ES, HTML): ${payload.contenidoEs}
--- END INPUT ---
`;

export async function translateNews(payload: TranslateNewsPayload): Promise<TranslateActionResult> {
  const apiKey = process.env.OPEN_ROUTER_API_KEY;
  const model = process.env.OPEN_ROUTER_MODEL ?? "google/gemma-3-27b-it:free";

  if (!apiKey) {
    return { success: false, error: "Open Router API Key no configurada en el servidor." };
  }

  try {
    const response = await fetch(OPEN_ROUTER_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: TRANSLATION_PROMPT(payload) }],
        response_format: { type: "json_object" },
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return {
        success: false,
        error: `Error de Open Router (${response.status}): ${err?.error?.message ?? "sin detalle"}`,
      };
    }

    const json = await response.json();
    const content = json.choices?.[0]?.message?.content;

    if (!content) {
      return { success: false, error: "La API no retornó contenido traducido." };
    }

    const parsed = JSON.parse(content) as TranslateNewsResult;

    if (!parsed.tituloEn || !parsed.resumenEn || !parsed.contenidoEn) {
      return { success: false, error: "La traducción recibida está incompleta." };
    }

    return { success: true, data: parsed };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return { success: false, error: `Error al conectar con Open Router: ${message}` };
  }
}
```

---

## 6. Custom Hook (`_hooks/use-translate-news.ts`)

```typescript
"use client";

import { useState, useTransition } from "react";
import { useFormContext } from "react-hook-form";
import { toast } from "react-toastify";
import { translateNews } from "../_actions/translate-news";
import type { NewsFormData } from "../_types";

export function useTranslateNews() {
  const { getValues, setValue } = useFormContext<NewsFormData>();
  const [isPending, startTransition] = useTransition();
  const [showConfirm, setShowConfirm] = useState(false);

  const hasEsContent = () => {
    const { tituloEs, resumenEs } = getValues();
    return tituloEs?.trim().length > 0 && resumenEs?.trim().length > 0;
  };

  const hasEnContent = () => {
    const { tituloEn, resumenEn, contenidoEn } = getValues();
    return !!(tituloEn || resumenEn || contenidoEn);
  };

  const runTranslation = () => {
    startTransition(async () => {
      const values = getValues();
      const result = await translateNews({
        tituloEs: values.tituloEs,
        resumenEs: values.resumenEs,
        contenidoEs: values.contenidoEs,
      });

      if (result.success) {
        setValue("tituloEn", result.data.tituloEn, { shouldValidate: true });
        setValue("resumenEn", result.data.resumenEn, { shouldValidate: true });
        setValue("contenidoEn", result.data.contenidoEn, { shouldValidate: true });
        toast.success("¡Traducción completada con IA! Revisa el contenido antes de guardar.");
      } else {
        toast.error(result.error);
      }
    });
  };

  const handleTranslateClick = () => {
    if (!hasEsContent()) {
      toast.warning("Completa el título y resumen en Español antes de traducir.");
      return;
    }
    if (hasEnContent()) {
      setShowConfirm(true); // muestra diálogo de confirmación
    } else {
      runTranslation();
    }
  };

  const handleConfirmOverwrite = () => {
    setShowConfirm(false);
    runTranslation();
  };

  return {
    isPending,
    showConfirm,
    setShowConfirm,
    handleTranslateClick,
    handleConfirmOverwrite,
    canTranslate: hasEsContent,
  };
}
```

---

## 7. Componente UI (`_components/TranslateButton.tsx`)

El botón se renderiza dentro del **tab EN**, en el header del `CardContent`, junto al subtítulo de la sección.

```tsx
"use client";

import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useTranslateNews } from "../_hooks/use-translate-news";

export function TranslateButton() {
  const { isPending, showConfirm, setShowConfirm, handleTranslateClick, handleConfirmOverwrite } =
    useTranslateNews();

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={handleTranslateClick}
        className="gap-1.5 text-xs border-primary/30 text-primary hover:bg-primary/5 hover:text-primary hover:border-primary/50 transition-all duration-200 rounded-full"
      >
        {isPending ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Sparkles className="w-3.5 h-3.5" />
        )}
        {isPending ? "Traduciendo..." : "Traducir con IA"}
      </Button>

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Sobrescribir traducción?</AlertDialogTitle>
            <AlertDialogDescription>
              Ya hay contenido en Inglés. Si continúas, la IA reemplazará los campos con una nueva
              traducción. Esta acción no se puede deshacer sin recargar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmOverwrite}>Sí, traducir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
```

---

## 8. Integración en `NewsForm.tsx`

El `TranslateButton` se inserta en el **header del tab EN**, a la derecha del `TabsList`, sin modificar la estructura del formulario:

```diff
// En el CardHeader del Card de Contenido Multilingüe
- <CardDescription>
-   Escribe el contenido principal en Español. El Inglés es opcional.
- </CardDescription>
+ <div className="flex items-center justify-between gap-4">
+   <CardDescription>
+     Escribe el contenido principal en Español. El Inglés es opcional.
+   </CardDescription>
+ </div>

// En TabsContent value="en" — inline, encima del primer FormField:
+ <div className="flex items-center justify-end mb-4">
+   <TranslateButton />
+ </div>
```

---

## 9. Variables de Entorno

| Variable              | Tipo     | Requerida      | Descripción                                              |
| :-------------------- | :------- | :------------- | :------------------------------------------------------- |
| `OPEN_ROUTER_API_KEY` | `string` | ✅ Sí          | API Key de Open Router (solo servidor)                   |
| `OPEN_ROUTER_MODEL`   | `string` | ❌ No          | Modelo a usar. Default: `google/gemma-3-27b-it:free`     |
| `NEXT_PUBLIC_APP_URL` | `string` | ❌ Recomendada | URL de la app para el header HTTP-Referer de Open Router |

**Modelos recomendados de Open Router:**

| Modelo             | Calidad  | Costo             | ID                           |
| :----------------- | :------- | :---------------- | :--------------------------- |
| Gemma 3 27B (Free) | Alta     | Gratis            | `google/gemma-3-27b-it:free` |
| GPT-4o Mini        | Muy Alta | ~$0.15/1M tokens  | `openai/gpt-4o-mini`         |
| Gemini Flash 1.5   | Muy Alta | ~$0.075/1M tokens | `google/gemini-flash-1.5`    |

---

## 10. Plan de Implementación

### Tarea 1: Configuración

- [ ] Agregar `OPEN_ROUTER_API_KEY` y `OPEN_ROUTER_MODEL` a `.env.local` y `.env.example`

### Tarea 2: Tipos

- [ ] Crear `src/@core/types/ai.types.ts` con `TranslateNewsPayload`, `TranslateNewsResult`, `TranslateActionResult`

### Tarea 3: Server Action

- [ ] Crear `src/app/(admin)/news/_actions/translate-news.ts`

### Tarea 4: Hook

- [ ] Crear `src/app/(admin)/news/_hooks/use-translate-news.ts`

### Tarea 5: Componente

- [ ] Crear `src/app/(admin)/news/_components/TranslateButton.tsx`

### Tarea 6: Integración

- [ ] Integrar `<TranslateButton />` en `NewsForm.tsx` dentro del tab EN

### Tarea 7: Validación

- [ ] Probar flujo completo: botón habilitado/deshabilitado, confirmación de sobrescritura, toast de éxito/error

---

## 11. Consideraciones de Escalabilidad

Este RFC sienta la base de una capa de IA transversal al panel admin:

- El `translateNews` Server Action puede ser refactorizado a `src/@core/actions/translate.ts` cuando otros módulos (eventos, publicidad) necesiten la misma funcionalidad.
- El hook `useTranslateNews` puede parametrizarse con un `FormConfig` que mapee los campos ES → EN de cada módulo, evitando duplicación.
- El tipo `TranslateActionResult` en `src/@core/types/ai.types.ts` ya está preparado para ser extendido con otros modelos o proveedores de IA.

---

## 12. Estimación

| Tarea                     | Tiempo Estimado |
| :------------------------ | :-------------- |
| Configuración de env vars | 5 min           |
| Types + Server Action     | 30 min          |
| Hook + Componente         | 30 min          |
| Integración en NewsForm   | 15 min          |
| QA + toast edge cases     | 20 min          |
| **Total**                 | **~1.5 horas**  |
