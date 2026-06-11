# RFC: Módulo de Autenticación Completo (RFC-002)

## 1. Architectural Proposal

### Justification

El módulo de autenticación ya tiene una base funcional (login + NextAuth v5 beta). Este RFC la **extiende** para cubrir el ciclo completo de sesión según el backend:

| Flujo | Estado Actual | RFC Propone |
|-------|--------------|-------------|
| Login (`/auth/login`) | ✅ Funcional | Mejorar tipado de respuesta |
| Access Token storage | ✅ NextAuth JWT cookie HttpOnly | Sin cambios — es la solución correcta |
| Refresh Token (`/auth/refresh`) | ❌ No implementado | Interceptor Axios proactivo |
| Logout con revocación (`/auth/logout`) | ⚠️ Solo signOut local | Llamar al backend antes de invalidar |
| Activación de cuenta (`/auth/activate`) | ❌ No implementado | Página + Server Action |

**Decisión de almacenamiento del access_token:**
El `access_token` se almacena **únicamente en la sesión de NextAuth** (JWT encriptado con `AUTH_SECRET`, enviado como cookie `HttpOnly`). Esto es lo más seguro ante XSS. El cliente nunca accede al token directamente de forma insegura; el interceptor de Axios lo obtiene via `/api/auth/session` (fetch interno). **No se debe guardar en localStorage.**

**Estrategia de Refresh:**
El backend emite un par de tokens en cada login (`access_token` de corta duración + `refresh_token` de larga duración). El frontend debe:
1. Almacenar el `refresh_token` en la sesión de NextAuth junto al `access_token`.
2. En el interceptor de respuesta de Axios, cuando reciba un `401`, intentar el refresh **una sola vez** (patrón "retry after refresh") antes de redirigir al login.
3. Actualizar la sesión de NextAuth con el nuevo par de tokens via un Route Handler.

### Flow Diagram

```mermaid
sequenceDiagram
    participant U as Usuario
    participant LF as LoginForm (Client)
    participant SA as authenticate() Server Action
    participant NA as NextAuth authorize()
    participant BE as Backend /auth/login
    participant AX as Axios interceptor
    participant RH as Route Handler /api/auth/refresh
    participant BER as Backend /auth/refresh

    U->>LF: Submit email + password
    LF->>SA: authenticate(formData)
    SA->>NA: signIn("credentials", data)
    NA->>BE: POST /auth/login
    BE-->>NA: { access_token, refresh_token, user }
    NA-->>NA: jwt callback → guarda tokens en JWT cookie
    SA-->>LF: "success"
    LF->>LF: router.push("/admin/calendario")

    note over AX: En petición posterior con token expirado
    AX->>BE: GET /any-protected-route (401)
    BE-->>AX: 401 Unauthorized
    AX->>RH: POST /api/auth/refresh (refresh_token desde sesión)
    RH->>BER: POST /auth/refresh
    BER-->>RH: { access_token, refresh_token }
    RH-->>RH: Actualizar sesión NextAuth
    AX->>BE: Retry petición original con nuevo access_token
    BE-->>AX: 200 OK
```

---

## 2. Component Design & State

### Hierarchy

```
src/app/
├── (public)/
│   ├── login/
│   │   ├── page.tsx                    [RSC] + metadata ✅ existente
│   │   ├── _components/
│   │   │   ├── LoginForm.tsx           ['use client'] ✅ existente
│   │   │   └── LoginHero.tsx           [RSC] ✅ existente
│   │   └── _hooks/
│   │       └── useLoginForm.ts         ['use client'] ✅ existente
│   │
│   └── activate/                       [NUEVO]
│       ├── page.tsx                    [RSC] + metadata
│       │   └── props: { searchParams: Promise<{ token: string }> }
│       ├── _components/
│       │   └── ActivateForm.tsx        ['use client']
│       └── _hooks/
│           └── useActivateForm.ts      ['use client']
│
├── api/
│   └── auth/
│       └── refresh/
│           └── route.ts               [NUEVO] Route Handler — llama /auth/refresh al backend
│
src/
├── @core/
│   ├── types/
│   │   └── auth.types.ts              [MODIFICAR] + RefreshToken, ActivateFormData
│   └── actions/
│       └── auth/
│           └── auth.actions.ts        [MODIFICAR] + activateAccount(), logout mejorado
│
├── lib/
│   ├── auth.ts                        [MODIFICAR] + refresh_token en jwt callback
│   └── axios.ts                       [MODIFICAR] interceptor de 401 con retry de refresh
│
└── types/
    └── next-auth.d.ts                 [MODIFICAR] + refresh_token en JWT augmentation
```

### State Management

| Capa | Herramienta | Responsabilidad |
|------|-------------|-----------------|
| Sesión global | NextAuth JWT cookie | `access_token` + `refresh_token` + `user` |
| Formulario login | `useLoginForm` hook (RHF + Zod) | Estado local del form, submit, pending |
| Formulario activación | `useActivateForm` hook (RHF + Zod) | Token de URL + nueva contraseña |
| Refresh silencioso | Interceptor Axios + Route Handler | Sin estado de UI — transparente al usuario |

---

## 3. API Contracts & Types

### Endpoints

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| `POST` | `/auth/login` | Pública | Login, devuelve par de tokens |
| `POST` | `/auth/refresh` | `refresh_token` en body | Renueva par de tokens |
| `POST` | `/auth/logout` | `Bearer access_token` | Revoca refresh_token en BD |
| `POST` | `/auth/activate` | Pública (`?token=xxx`) | Activa cuenta con nueva contraseña |

### Interfaces / Types

```typescript
// src/@core/types/auth.types.ts — contratos completos

import { z } from "zod";

// ── Schemas Zod ───────────────────────────────────────────────────────────────

export const LoginSchema = z.object({
  email: z.string().email({ message: "Email inválido." }),
  password: z.string().min(6, { message: "Mínimo 6 caracteres." }),
});

export const ActivateAccountSchema = z
  .object({
    password: z.string().min(8, { message: "Mínimo 8 caracteres." }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

// ── Form Data ─────────────────────────────────────────────────────────────────

export type LoginFormData     = z.infer<typeof LoginSchema>;
export type ActivateFormData  = z.infer<typeof ActivateAccountSchema>;

// ── API Responses ─────────────────────────────────────────────────────────────

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
};

export type Auth = AuthTokens & {
  user: User;
};

export type RefreshResponse = AuthTokens; // /auth/refresh devuelve solo tokens

// ── Entidades ─────────────────────────────────────────────────────────────────

export type User = {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  gender: string | null;
  birthdate: string | null;
  emailVerified: string | null; // ISO string, no Date (serializable para NextAuth)
};
```

---

## 4. UX/UI & Performance Considerations

### Estados de carga y error

| Flujo | Estado pendiente | Estado de error |
|-------|-----------------|-----------------|
| Login | `ButtonLoader` con `isPending` de `useTransition` ✅ | `toast.error()` con mensaje del backend |
| Activación | `ButtonLoader` con `isPending` de `useTransition` | `toast.error()` + `FormMessage` de Zod |
| Refresh silencioso | Sin UI — transparente | Redirige a `/login` |
| Logout | `isPending` en botón de nav | Redirige a `/login` tras `signOut` |

### Consideraciones de seguridad en UX

- **Rate limiting (5 intentos/min):** Cuando el backend responda `429 Too Many Requests`, mostrar mensaje específico: *"Demasiados intentos. Espera un momento."*
- **Token de activación inválido/expirado:** La página `/activate?token=xxx` debe verificar el token al cargar (en el RSC `page.tsx`) y mostrar un estado de error antes de renderizar el formulario.
- **Refresh fallido:** No mostrar error técnico — redirigir silenciosamente a login con un toast informativo: *"Tu sesión expiró. Por favor, vuelve a iniciar sesión."*
- **Hidratación:** El `LoginForm` y `ActivateForm` son Client Components hoja — no hay riesgo de hydration mismatch.

### Performance

- `priority` en el logo de `/login` y `/activate` para LCP óptimo ✅ (ya aplicado).
- El Route Handler `/api/auth/refresh` se ejecuta en el Edge/Node runtime del servidor — sin latencia de roundtrip extra desde el cliente.
- El interceptor de Axios usa una cola (`failedQueue`) para evitar múltiples llamadas paralelas al `/auth/refresh` cuando hay peticiones concurrentes con token expirado.

---

## 5. Sequential Implementation Plan

### Capa 1 — Contratos y Types
- [ ] Actualizar `src/@core/types/auth.types.ts`:
  - Agregar `AuthTokens`, `RefreshResponse`, `ActivateFormData`, `ActivateAccountSchema`
  - Modificar `Auth` para incluir `refresh_token`
  - Cambiar `emailVerified` de `Date | null` a `string | null`
- [ ] Actualizar `src/types/next-auth.d.ts`:
  - Agregar `refresh_token: string` en `Session` y `JWT`
- [ ] Actualizar `src/@core/index.ts`:
  - Exportar `AuthTokens`, `RefreshResponse`, `ActivateFormData`, `ActivateAccountSchema`

---

### Capa 2 — Peticiones y Acciones

- [ ] Actualizar `src/lib/auth.ts`:
  - Modificar `jwt` callback para persistir `refresh_token` además del `access_token`
  - Modificar `session` callback para exponer `refresh_token`
- [ ] Crear `src/app/api/auth/refresh/route.ts`:
  - Route Handler `POST` que lee `refresh_token` de la sesión y llama al backend `/auth/refresh`
  - Devuelve el nuevo par de tokens al cliente
- [ ] Actualizar `src/lib/axios.ts`:
  - Reemplazar el interceptor de respuesta 401 con el patrón "retry after refresh" con cola de promesas
- [ ] Actualizar `src/@core/actions/auth/auth.actions.ts`:
  - Mejorar `logout`: llamar a `POST /auth/logout` en el backend con el `access_token` antes de hacer `signOut()`
  - Agregar `activateAccount(token: string, formData: ActivateFormData): Promise<string>`

---

### Capa 3 — UI Primitivas / Componentes Hoja

- [ ] Crear `src/app/(public)/activate/_components/ActivateForm.tsx`:
  - `'use client'` — Formulario con campos `password` + `confirmPassword`
  - Recibe `token: string` como prop (pasado desde el RSC)
  - Muestra `ButtonLoader` con `isPending` de `useTransition`
- [ ] Crear `src/app/(public)/activate/_components/ActivateHero.tsx`:
  - Componente estático con logo y texto descriptivo de activación

---

### Capa 4 — Custom Hooks / Integración

- [ ] Crear `src/app/(public)/activate/_hooks/useActivateForm.ts`:
  - `'use client'` — encapsula `useForm<ActivateFormData>`, `useTransition`, `onSubmit`
  - `onSubmit` llama a `activateAccount(token, data)` y maneja éxito/error con `toast`
  - En éxito: `router.push("/login")` con toast de confirmación

---

### Capa 5 — Ensamblaje y Ruteo

- [ ] Crear `src/app/(public)/activate/page.tsx`:
  - RSC + `export const metadata`
  - Lee `searchParams: Promise<{ token?: string }>` de forma asíncrona (`await searchParams`)
  - Si no hay token: renderiza estado de error estático
  - Si hay token: renderiza `<ActivateForm token={token} />`
- [ ] Actualizar `src/@core/config/auth.config.ts`:
  - Agregar `/activate` a `ROUTES.publicPaths`
- [ ] Verificar `src/middleware.ts`:
  - Confirmar que el matcher excluye `/api/auth/refresh` de la validación de sesión de NextAuth
