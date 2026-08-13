# Definition of Done (DoD) — Módulo de Clientes / Empresas

Este documento detalla los criterios de aceptación y las pruebas manuales requeridas para dar por finalizada la implementación del **RFC-004 (Módulo de Clientes / Empresas)**.

## 1. Validaciones Funcionales (CRUD y Lógica de Negocio)

### 1.1. Clientes (PF/PJ)
- [ ] **Creación (POST):**
  - [ ] Se puede crear una Persona Física (PF) correctamente (validando campos obligatorios de PF: Nombres, Apellidos).
  - [ ] Se puede crear una Persona Jurídica (PJ) correctamente (validando campos obligatorios de PJ: Razón Social).
  - [ ] El RUC valida correctamente el formato. Si el backend responde `409 Conflict` (duplicado), el frontend maneja y muestra el error (toast).
- [ ] **Lectura (GET):**
  - [ ] El listado paginado en `/clientes` renderiza correctamente y permite navegación de páginas.
  - [ ] Los filtros del listado (Búsqueda por nombre/RUC, Tipo PF/PJ, Estado) funcionan.
  - [ ] El detalle del cliente `/clientes/[id]` carga la información en el layout 1/3 + 2/3.
- [ ] **Actualización (PATCH):**
  - [ ] Se puede editar un cliente existente, los cambios se reflejan inmediatamente (revalidación de caché en servidor y cliente).
- [ ] **Eliminación Lógica (DELETE):**
  - [ ] Se puede eliminar un cliente solicitando confirmación a través de `DeleteClientDialog`. Tras éxito, redirige a `/clientes`.

### 1.2. Representantes Legales
- [ ] **Creación:** Se puede agregar un representante desde la pestaña "Representantes" del cliente.
- [ ] **Lectura:** La lista se carga en su respectiva pestaña (`RepresentativeList.tsx`).
- [ ] **Actualización:** Se puede editar un representante existente.
- [ ] **Eliminación:** `DeleteRepresentativeDialog` funciona correctamente.

### 1.3. Establecimientos (Sedes)
- [ ] **Creación:** Se puede crear un establecimiento, incluyendo datos opcionales de geocerca si se proveen.
- [ ] **Lectura:** El detalle del establecimiento (`/clientes/[id]/establecimientos/[estId]`) carga correctamente la información específica.
- [ ] **Actualización:** Se puede editar la información.
- [ ] **Eliminación:** `DeleteEstablishmentDialog` funciona correctamente.

### 1.4. Contratos
- [ ] **Creación:** Dentro del detalle de un establecimiento, se puede crear un contrato (ej. Abono Fijo) asignando Monto, Vigencia y Tipo.
- [ ] **Lectura:** La tabla de contratos carga correctamente y muestra el `ContractStatusBadge` (Activo, Vencido, etc.) con sus colores adecuados.
- [ ] **Actualización:** Se puede editar el contrato.
- [ ] **Eliminación:** `DeleteContractDialog` funciona correctamente.

### 1.5. Asignación de Personal
- [ ] **Asignación (POST):** Permite buscar/seleccionar personal y asignarlo al establecimiento con fecha de inicio.
- [ ] **Lectura (GET):** Se lista el personal actualmente asignado.
- [ ] **Desasignación (DELETE):** Se puede remover el personal del establecimiento.

---

## 2. Validaciones Técnicas y de UI/UX

### 2.1. Server Actions y Fetching
- [ ] Todas las mutaciones se hacen a través de Server Actions protegidas enviando los headers de autorización (`getAuthHeaders()`).
- [ ] Todas las Server Actions que mutan datos llaman a `revalidatePath` para limpiar la caché de RSC.
- [ ] Los queries de cliente (`useClients`, `useClient`, etc.) con React Query tienen un `staleTime` configurado (ej. 30s-60s) para evitar recargas constantes en tabs o al volver atrás.
- [ ] La UI utiliza estados de carga suaves (`Suspense`, skeletons para tablas, y `placeholderData` en queries para evitar layout shift).

### 2.2. Diseño (ui-craft-engineer)
- [ ] Los formularios usan React Hook Form + Zod (`ClientSchema`, `EstablishmentSchema`, etc.), mostrando los mensajes de error en los inputs.
- [ ] Se implementaron los badges requeridos: `ClientTypeBadge` y `ContractStatusBadge`.
- [ ] Se respetan los tokens visuales, clases de Shadcn/UI y micro-interacciones (hover en filas, transiciones en botones).
- [ ] En pantallas móviles/pequeñas, el layout responde de manera adecuada (overflow en tablas, tabs scrollables).

### 2.3. SEO y Metadatos
- [ ] La página principal (`/clientes/page.tsx`) expone metadatos estáticos (`title: 'Clientes | Vyma Admin'`).
- [ ] La página de detalle de cliente utiliza `generateMetadata` para mostrar dinámicamente la razón social o nombre de fantasía en el `title` de la pestaña del navegador.
- [ ] Los componentes de navegación (`BreadcrumbSetter`) actualizan su estado reflejando la ruta actual del módulo.

---

## 3. Pruebas de Flujo End-to-End (E2E Manual)

> Antes de dar la tarea como completada, ejecutar este flujo:

1. Ingresar a `/clientes`. Confirmar carga inicial.
2. Click en "+ Nuevo Cliente". Llenar un formulario incompleto y tratar de guardar. (Validar errores de zod).
3. Llenar completo como Persona Jurídica y guardar. (Debe redirigir/mostrar el nuevo en el listado).
4. Entrar al detalle del cliente creado.
5. Ir a tab "Establecimientos", crear un nuevo Establecimiento.
6. Entrar al Establecimiento creado, crear un Contrato.
7. Volver al Cliente, editar el nombre de fantasía, guardar.
8. Eliminar el Cliente. Confirmar la redirección a `/clientes` y que ya no aparece (o su estado cambió) en la lista.
