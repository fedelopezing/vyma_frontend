# RFC: Adaptación Multi-Tenant del Company Switcher (RFC-001)

## 1. Architectural Proposal

- **Justification:** El backend de Vyma maneja dos flujos de autenticación: _Single-Tenant_ (el usuario tiene una sola empresa y el backend devuelve el objeto `user.company`) y _Multi-Tenant_ (el usuario tiene múltiples empresas y devuelve un array `companies`). Para simplificar el manejo de UI en el frontend y evitar bifurcaciones repetitivas, se propone **normalizar el estado** a nivel de los callbacks de NextAuth. El frontend unificará esto para que el componente consuma siempre un array `companies`, delegando a la UI la decisión de mostrar un menú interactivo o un indicador estático.
- **Flow Diagram:**

```mermaid
graph TD
    A[RootLayout RSC] -->|auth()| B(NextAuth JWT/Session)
    B -->|Normaliza payload único o múltiple| C[Session Object]
    C -->|Pasa companies[]| D[CompanySwitcher]
    D --> E{companies.length > 1?}
    E -->|Sí| F[Muestra DropdownMenu con mutación de cambio]
    E -->|No| G[Muestra Indicador Estático sin ChevronDown]
```

## 2. Component Design & State

- **Hierarchy:**
  - `RootLayout` (`src/app/admin/layout.tsx` - RSC): Proveedor de `Session` y pasador de parámetros.
  - `CompanySwitcher` (`src/components/admin/company-switcher.tsx` - `'use client'`): Componente interactivo que reacciona a la longitud de las `companies`.
- **State Management:**
  - No hay estado adicional local, el cambio de empresa sigue siendo orquestado por el hook `useSelectCompany` usando TanStack Query y recarga la sesión vía NextAuth.

## 3. API Contracts & Types

- **Endpoints:** El consumo de la API (`/api/auth/select-company`) permanece intacto.
- **Interfaces/Types:**
  - Se ampliará la interfaz `User` en `src/@core/types/auth.types.ts` para mapear el caso en que venga el objeto `company` (Single-Tenant).
  - El callback JWT de NextAuth mapeará el objeto `user.company` hacia el formato `CompanyOption` y lo agregará al array de `token.companies` en caso de no existir.

## 4. UX/UI & Performance Considerations

- **UI Estática:** Cuando el arreglo contenga 1 sola compañía, el `CompanySwitcher` no renderizará el `DropdownMenu` entero. Mapeará un elemento HTML estático (`div`) conservando el mismo estilo (fondo translúcido, borde redondeado, texturas) pero sin cursor pointer y sin ícono de despliegue (`ChevronDown`).
- **Remoción de "Nueva Empresa":** El ítem "Nueva Empresa" se removerá del dropdown por completo, acatando el requisito de que solo el Super Admin puede crearlas.
- **Evitar Bailouts:** Se mantiene el componente sin hooks de estado complejo que requieran Suspense Boundaries en el layout principal.

## 5. Sequential Implementation Plan

- **[ ] Capa 1: Contratos y Types:** Ajustar `User` en `src/@core/types/auth.types.ts` incorporando la propiedad opcional `company: { id: string; uuid: string; name: string }`.
- **[ ] Capa 2: Peticiones y Acciones (NextAuth):** Modificar el archivo `src/lib/auth.ts`. En el callback `jwt`, revisar si el usuario trae `user.company` y, de ser así, inyectarlo como un ítem válido dentro de `token.companies`. Asegurarse de asignar el `companyUuid` por defecto.
- **[ ] Capa 3: UI Primitivas / Componentes Hoja:** Refactorizar `src/components/admin/company-switcher.tsx`. Agregar validación `if (companies.length <= 1) return <StaticIndicator />`, eliminar la opción "Nueva Empresa" y optimizar la interactividad.
