# RFC: Módulo de Autenticación con Soporte Multi-Tenant (RFC-002)

## 1. Architectural Proposal

### Justification

El módulo de autenticación del frontend se amplía para dar soporte a la arquitectura multi-tenant de Vyma. Un mismo usuario puede estar asociado a múltiples empresas con diferentes roles. El flujo de login debe manejar la lógica de bifurcación descrita por el backend:

| Caso                                          | Respuesta del Backend                                                  | Comportamiento del Frontend                                                                                                     |
| --------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Caso A: Una sola Empresa** o **SuperAdmin** | `{ requiresCompanySelection: false, accessToken, refreshToken, user }` | Inicia sesión de inmediato y redirige al dashboard.                                                                             |
| **Caso B: Múltiples Empresas**                | `{ requiresCompanySelection: true, selectionToken, companies }`        | Establece sesión temporal en NextAuth, el middleware bloquea el acceso a `/admin/*` y redirige a la pantalla `/select-company`. |

**Estrategia de Sesión con NextAuth:**

1. **Fase Temporal (Caso B):** El JWT y la sesión de NextAuth persisten la bandera `requiresCompanySelection: true`, el `selectionToken` (JWT con expiración de 5 minutos en backend) y el arreglo de `companies` disponibles.
2. **Selección y Consolidación:** En `/select-company`, el usuario elige una organización. El cliente realiza una petición a `/auth/select-company` enviando el `companyUuid` y adjuntando el `selectionToken` en la cabecera `Authorization`. Al recibir los tokens definitivos (`accessToken`, `refreshToken`) y el objeto `user`, el frontend ejecuta `update()` de NextAuth para actualizar el JWT y marcar `requiresCompanySelection: false`.
3. **Persistencia y Refresh:** Ambos tokens se guardan de forma encriptada en la cookie `HttpOnly` del JWT de NextAuth. El refresh token se utiliza de forma transparente mediante el interceptor Axios en la ruta `/api/auth/refresh`.

### Flow Diagram

```mermaid
sequenceDiagram
    participant U as Usuario
    participant LF as LoginForm (Client)
    participant SC as SelectCompanyForm (Client)
    participant SA as authenticate() Server Action
    participant NA as NextAuth (JWT / Session)
    participant BE as Backend /auth/login
    participant BES as Backend /auth/select-company
    participant RH as Route Handler /api/auth/select-company

    U->>LF: Ingresa email + password
    LF->>SA: authenticate(credentials)
    SA->>NA: signIn("credentials", credentials)
    NA->>BE: POST /auth/login

    alt Caso A: 1 Empresa o SuperAdmin
        BE-->>NA: { accessToken, refreshToken, user }
        NA-->>NA: jwt() → Almacena tokens y user en cookie JWT
        SA-->>LF: { success: true, requiresSelection: false }
        LF->>LF: router.push("/admin/calendario")
    else Caso B: Múltiples Empresas
        BE-->>NA: { requiresCompanySelection: true, selectionToken, companies }
        NA-->>NA: jwt() → Almacena selectionToken y companies en cookie JWT
        SA-->>LF: { success: true, requiresSelection: true }
        LF->>LF: router.push("/select-company")
    end

    note over SC: Pantalla /select-company (Bloqueado por Middleware si requiere selección)
    U->>SC: Selecciona empresa (companyUuid)
    SC->>RH: POST /api/auth/select-company { companyUuid }
    RH->>BES: POST /auth/select-company { companyUuid } (Headers: Bearer selectionToken)
    BES-->>RH: { accessToken, refreshToken, user }
    RH-->>SC: { success: true, accessToken, refreshToken, user }
    SC->>NA: update({ accessToken, refreshToken, user })
    NA-->>NA: jwt(trigger: "update") → Consolida sesión definitiva
    SC->>SC: router.push("/admin/calendario")
```

---

## 2. Component Design & State

### Hierarchy

```
src/app/
├── (public)/
│   ├── login/
│   │   ├── page.tsx                    [RSC]
│   │   └── _components/
│   │       └── LoginForm.tsx           ['use client']
│   │
│   ├── select-company/                 [NUEVO]
│   │   ├── page.tsx                    [RSC]
│   │   ├── _components/
│   │   │   └── SelectCompanyForm.tsx   ['use client']
│   │   └── _hooks/
│   │       └── useSelectCompany.ts     ['use client']
│   │
│   └── activate/
│       ├── page.tsx                    [RSC]
│       └── _components/
│           └── ActivateForm.tsx        ['use client']
│
├── api/
│   └── auth/
│       ├── refresh/
│       │   └── route.ts                [MODIFICAR] - Adapta a camelCase del backend
│       └── select-company/
│           └── route.ts                [NUEVO] - Envía selección al backend
│
src/
├── @core/
│   ├── types/
│   │   └── auth.types.ts               [MODIFICAR] - Estructura de login bifurcado
│   └── actions/
│       └── auth/
│           └── auth.actions.ts         [MODIFICAR] - signIn adaptado
│
├── lib/
│   ├── auth.ts                         [MODIFICAR] - Manejo de update() en jwt callback
│   └── axios.ts                        [MODIFICAR] - Interceptor para adjuntar accessToken
│
└── types/
    └── next-auth.d.ts                  [MODIFICAR] - Añadir tipado de multi-tenancy
```

### State Management

| Recurso                      | Proveedor                                  | Alcance                                                                                                   |
| ---------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Banderas de Tenant y Listado | NextAuth Session                           | Global. Determina si el middleware fuerza redirección a `/select-company` o permite acceder a `/admin/*`. |
| Selección activa de Empresa  | NextAuth JWT (`companyId` / `companyUuid`) | Global. Utilizado en cabeceras Axios para asegurar que las peticiones se realicen en el tenant correcto.  |
| Formulario de Selección      | `useSelectCompany`                         | Local. Maneja la empresa activa seleccionada en UI y el estado de carga (isPending).                      |

---

## 3. API Contracts & Types

### Endpoints

| Método | Endpoint               | Cabecera / Auth                          | Body                  | Respuesta (200 OK)                    |
| ------ | ---------------------- | ---------------------------------------- | --------------------- | ------------------------------------- |
| `POST` | `/auth/login`          | Pública                                  | `{ email, password }` | `LoginResponse` (Caso A o B)          |
| `POST` | `/auth/select-company` | `Authorization: Bearer <selectionToken>` | `{ companyUuid }`     | `{ accessToken, refreshToken, user }` |
| `POST` | `/auth/refresh`        | Pública                                  | `{ refreshToken }`    | `{ accessToken, refreshToken }`       |
| `POST` | `/auth/logout`         | `Authorization: Bearer <accessToken>`    | _Ninguno_             | `{ success: true }`                   |

### Interfaces / Types

```typescript
// src/@core/types/auth.types.ts

import { z } from "zod";

// ── Schemas de Validación ───────────────────────────────────────────────────
export const LoginSchema = z.object({
  email: z.string().email({ message: "Email inválido." }),
  password: z.string().min(6, { message: "Mínimo 6 caracteres." }),
});

export const SelectCompanySchema = z.object({
  companyUuid: z.string().uuid({ message: "UUID de empresa inválido." }),
});

export type LoginFormData = z.infer<typeof LoginSchema>;
export type SelectCompanyFormData = z.infer<typeof SelectCompanySchema>;

// ── Contratos de API ─────────────────────────────────────────────────────────
export type CompanyOption = {
  uuid: string;
  name: string;
  role: string; // Rol asignado en esta membresía (ej. "manager", "admin")
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  gender: string | null;
  birthdate: string | null;
  emailVerified: string | null;
};

// Respuesta bifurcada del Login
export type LoginResponse =
  | {
      requiresCompanySelection: false;
      accessToken: string;
      refreshToken: string;
      user: AuthUser;
    }
  | {
      requiresCompanySelection: true;
      selectionToken: string;
      companies: CompanyOption[];
    };

export type AuthSuccess = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
};
```

```typescript
// src/types/next-auth.d.ts

import type { DefaultSession } from "next-auth";
import type { AuthUser, CompanyOption } from "@/@core";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
    refreshToken?: string;
    requiresCompanySelection?: boolean;
    selectionToken?: string;
    companies?: CompanyOption[];
    user: AuthUser & Omit<DefaultSession["user"], "emailVerified">;
  }

  interface User {
    accessToken?: string;
    refreshToken?: string;
    requiresCompanySelection?: boolean;
    selectionToken?: string;
    companies?: CompanyOption[];
    user?: AuthUser;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    requiresCompanySelection?: boolean;
    selectionToken?: string;
    companies?: CompanyOption[];
    user?: AuthUser;
  }
}
```

---

## 4. UX/UI & Performance Considerations

### Estilo Premium de Selección de Organización

Para garantizar una transición visual invisible y profesional, la pantalla `/select-company` se implementará basándose exactamente en el diseño de la pantalla de Stitch **Selección de Organización - Vyma CRM** (ID: `cd7fa333a96e4a8c90e9076c8f4130dc`):

1. **Layout e Iluminación (Herencia de Login):** Un contenedor flotante centrado sobre un fondo oscuro profundo (`#131313`) con un sutil gradiente o resplandor de fondo (`#00b4ad` con desenfoque de 120px) para mantener al usuario en una zona visual de continuidad segura.
2. **Jerarquía Visual y Tarjetas de Empresas:**
   - Cada empresa se renderiza en una tarjeta/fila interactiva con esquinas `rounded-xl` y fondo de contraste tonal (`surface-container-low`).
   - El avatar del extremo izquierdo es circular y muestra las iniciales de la empresa (ej: "VA" para "Vyma S.A."), usando un estilo minimalista.
   - A la derecha, un badge en píldora muestra el rol asignado (ej: "manager") usando el color azul índigo (`#4F46E5`) con texto blanco, alineado con las tendencias del CRM.
3. **Feedback de Interacción (Hover):** Al pasar el cursor, la tarjeta se ilumina suavemente con una transición idéntica a los ítems del sidebar del Admin Template, aplicando un sutil borde activo azul o teal.
4. **Acción de Salida:** Un botón de "Cerrar sesión" de bajo impacto visual (estilo secundario/ghost) en la parte inferior, permitiendo cancelar el proceso de forma segura.

### Rendimiento y Seguridad

- **Bypass de Middleware:** El middleware interceptará `/admin/*` y forzará la redirección a `/select-company` si la sesión tiene activo el flag `requiresCompanySelection`.
- **Prevención de Expiración:** El `selectionToken` dura únicamente 5 minutos. En caso de expirar o fallar la selección, la API arroja un error controlado que fuerza al usuario a cerrar la sesión temporal y volver al `/login`.

---

## 5. Sequential Implementation Plan

### Capa 1 — Contratos y Types

- [ ] Modificar `src/@core/types/auth.types.ts`:
  - Definir `CompanyOption`, `LoginResponse`, `AuthSuccess`, y `SelectCompanySchema`.
  - Asegurar la consistencia tipográfica en camelCase (`accessToken`, `refreshToken`) para coincidir con la arquitectura del backend.
- [ ] Modificar `src/types/next-auth.d.ts`:
  - Ampliar `Session`, `User`, y `JWT` con las propiedades `accessToken`, `refreshToken`, `requiresCompanySelection`, `selectionToken` y `companies`.

---

### Capa 2 — Peticiones y Acciones

- [ ] Modificar `src/lib/auth.ts`:
  - Ajustar el `CredentialsProvider` para que en `authorize` se retorne directamente el objeto de respuesta del backend (sea de Tipo A o de Tipo B).
  - Actualizar el callback `jwt` para:
    - En la inicialización (`if (user)`), almacenar `requiresCompanySelection`, `selectionToken`, `companies`, `accessToken`, `refreshToken` y `user` según corresponda.
    - En el disparador de actualización (`trigger === "update"`), inyectar los datos definitivos (`accessToken`, `refreshToken`, `user`) y remover las variables temporales de selección.
  - Actualizar el callback `session` para mapear de manera reactiva todos los campos del JWT a la sesión del cliente.
- [ ] Crear el Route Handler `src/app/api/auth/select-company/route.ts`:
  - Recibir la petición con `companyUuid`.
  - Obtener el `selectionToken` de la sesión del usuario.
  - Llamar al backend `POST /auth/select-company` enviando el UUID en el cuerpo y el token en la cabecera `Authorization: Bearer <selectionToken>`.
  - Retornar la respuesta exitosa con el token y usuario consolidado.
- [ ] Modificar `src/lib/axios.ts`:
  - Actualizar los interceptores de Axios para usar `accessToken` y `refreshToken` (en camelCase).
  - Asegurar que las peticiones ordinarias inyecten el `accessToken` activo de la sesión.
- [ ] Modificar `src/@core/actions/auth/auth.actions.ts`:
  - Asegurar que el método `authenticate` maneje correctamente las respuestas bifurcadas y retorne la bandera `requiresSelection` al formulario.

---

### Capa 3 — UI de la Pantalla de Selección

- [ ] Crear la pantalla interactiva `src/app/(public)/select-company/_components/SelectCompanyForm.tsx`:
  - Diseñar la UI premium con el mensaje central, la lista de empresas interactivas y el avatar/badge de rol.
  - Incorporar el estilo estético móvil/centrado con gradiente de fondo coherente con el login.
  - Añadir el botón secundario "Cerrar sesión" que llame directamente a la acción de `signOut()`.

---

### Capa 4 — Custom Hooks de Integración

- [ ] Crear el hook `src/app/(public)/select-company/_hooks/useSelectCompany.ts`:
  - Encapsular la lógica de selección de empresa.
  - Consumir el Route Handler de selección `/api/auth/select-company`.
  - En éxito, disparar `update()` de NextAuth para consolidar la sesión y realizar la redirección final a `/admin/calendario`.

---

### Capa 5 — Ensamblaje y Ruteo

- [ ] Crear `src/app/(public)/select-company/page.tsx`:
  - Ruta protegida/pública que lee la sesión.
  - Pasa la lista de empresas y el token a `<SelectCompanyForm />`.
- [ ] Modificar `src/@core/config/auth.config.ts` y `src/middleware.ts`:
  - Añadir `/select-company` a las rutas del sistema.
  - Actualizar la lógica del callback `authorized` del middleware para forzar la redirección a `/select-company` si el usuario tiene una sesión iniciada pero su bandera `requiresCompanySelection` es verdadera, e impedirle el acceso a `/admin/*`.
