# Definition of Done (DoD) - Módulo de Puestos y Cargos (RFC-009)

Este documento detalla la lista exhaustiva de pruebas funcionales, validaciones de negocio y criterios de aceptación requeridos para certificar y dar por finalizada la implementación del **Módulo de Puestos y Cargos (Positions)** en el Panel Administrativo de Vyma Next.js (`(admin)/configuraciones/puestos`) y su integración con el **Módulo de Personal** (`(admin)/personal`).

---

## 1. Navegación y Estructura de Acceso

- [ ] **Menú Lateral (Sidebar):**
  - [x] En la sección "Configuraciones" (`CompanyModule.SERVICES`), aparece visible el ítem **"Puestos / Cargos"** con enlace a `/configuraciones/puestos`.
  - [x] El acceso está habilitado para roles autorizados (`TENANT_ADMIN`, `MANAGER` y SuperAdmin).
- [ ] **Rutas y Breadcrumbs:**
  - [x] Al hacer clic en "Puestos / Cargos", la aplicación navega sin recarga completa a `/configuraciones/puestos`.
  - [x] El `ModuleBreadcrumb` superior muestra la jerarquía dinámica: `Configuraciones > Puestos / Cargos`.
- [x] **Consistencia de Layout:**
  - [x] El layout del módulo (`layout.tsx`) mantiene el espaciado responsivo (`p-4 sm:p-6 lg:p-8`) y estética visual uniforme con el resto del panel administrativo.

---

## 2. Catálogo Principal de Puestos (`/configuraciones/puestos`)

- [x] **Renderizado Inicial (RSC):**
  - [x] La página carga mediante Server Component (`page.tsx`) llamando a `getPositions()`.
  - [x] En transiciones lentas se renderiza el esqueleto de carga (`TableSkeleton` y `loading.tsx`).
- [x] **Columnas de la Tabla:**
  - [x] **Cargo / Denominación:** Muestra el ícono representativo (`Briefcase`) y el nombre del cargo en tipografía destacada.
  - [x] **Descripción:** Muestra la descripción ingresada o un guion em-dash (`—`) si es nula/vacía, limitada a 2 líneas (`line-clamp-2`).
  - [x] **Estado:** Badge semántico (`PositionStatusBadge`) mostrando:
    - Verde esmeralda con punto indicador para **Activo**.
    - Neutro / muted para **Inactivo**.
  - [x] **Acciones:** Botón de edición con ícono de lápiz (`Pencil`) y botón de eliminación con ícono de papelera (`Trash2`).
- [x] **Búsqueda Dinámica en Tiempo Real:**
  - [x] El campo de búsqueda filtra de forma reactiva por nombre o descripción usando el hook `usePositions`.
  - [x] La búsqueda no reinicia la página ni produce parpadeos.
- [x] **Filtro por Estado:**
  - [x] El desplegable permite alternar entre: *Todos los estados*, *Solo Activos* y *Solo Inactivos*.
  - [x] La combinación de búsqueda textual y filtro de estado funciona correctamente.
- [x] **Estados Vacíos (Empty States):**
  - [x] Si la búsqueda no arroja coincidencias, se despliega una tarjeta con mensaje explicativo y botón para *"Limpiar filtros"*.
  - [x] Si la empresa no tiene ningún cargo registrado, se muestra el estado vacío inicial con botón de llamada a la acción (CTA): *"Crear primer cargo"*.

---

## 3. Alta de Puesto / Cargo (`/configuraciones/puestos/nuevo`)

- [ ] El botón **"Nuevo Cargo"** en la barra superior redirige a `/configuraciones/puestos/nuevo`.
- [ ] El Breadcrumb refleja la ruta: `Configuraciones > Puestos / Cargos > Nuevo Cargo`.
- [ ] **Validación con React Hook Form + Zod (`CreatePositionSchema`):**
  - [ ] **Nombre:** Obligatorio. Rechaza cadenas vacías o solo espacios. Máximo 100 caracteres.
  - [ ] **Descripción:** Opcional. Permite texto explicativo de hasta 255 caracteres.
  - [ ] Los mensajes de validación aparecen claramente debajo de cada input sin desfasar el diseño.
- [ ] **Persistencia y Feedback:**
  - [ ] Al presionar "Guardar Cargo", el botón entra en estado de carga (`Loader2` spinner con texto *"Guardando..."*).
  - [ ] Al completarse con éxito, se muestra un Toast de confirmación (`"Cargo creado correctamente"`), se invalida la caché de React Query (`["positions"]`) y se redirige a `/configuraciones/puestos`.
  - [ ] El nuevo puesto aparece inmediatamente en la tabla del catálogo.

---

## 4. Edición de Puesto / Cargo (`/configuraciones/puestos/[id]/editar`)

- [ ] Al hacer clic en el botón de edición (lápiz) de una fila, redirige a `/configuraciones/puestos/[id]/editar`.
- [ ] El Breadcrumb refleja la ruta dinámica: `Configuraciones > Puestos / Cargos > [Nombre del Puesto] > Editar`.
- [ ] La metadata del navegador (`<title>`) resuelve: `Editar [Nombre del Puesto] | Vyma Admin`.
- [ ] **Carga Inicial de Datos:**
  - [ ] Los campos del formulario se pre-populan con los valores actuales del cargo (`name`, `description`, `isActive`).
  - [ ] Si el `id` en la URL no es un número válido o no existe en la base de datos, se ejecuta `notFound()` presentando la página 404 personalizada.
- [ ] **Conmutación de Estado (Switch `isActive`):**
  - [ ] En modo edición se muestra el switch de estado con texto explicativo ("Los cargos inactivos no aparecerán disponibles para nuevos colaboradores...").
  - [ ] Permite conmutar entre Activo e Inactivo.
- [ ] **Persistencia:**
  - [ ] Al presionar "Actualizar Cargo", se ejecuta la Server Action `updatePosition`.
  - [ ] Se muestra Toast de éxito (`"Cargo actualizado correctamente"`), se invalidan las queries en caché y se redirige al catálogo.

---

## 5. Prevención de Duplicados (Regla UNIQUE Tenant / 409 Conflict)

- [ ] **Intento de duplicado en creación:**
  - [ ] Al intentar registrar un cargo con un nombre idéntico a uno existente en la misma empresa (ej. `"Personal de Limpieza"` ya registrado):
  - [ ] La API responde con `409 Conflict`.
  - [ ] El frontend captura el error y despliega el Toast: `"Ya existe un cargo con este nombre en tu organización."`.
  - [ ] El usuario permanece en el formulario con sus datos intactos para modificar el nombre.
- [ ] **Intento de duplicado en edición:**
  - [ ] Al cambiar el nombre de un cargo por otro existente en la misma empresa se produce el mismo comportamiento amigable sin bloqueo.

---

## 6. Eliminación Segura e Integridad Referencial (`DeletePositionDialog`)

- [ ] Al presionar el botón de eliminar (papelera), se abre el diálogo de confirmación modal (`AlertDialog`).
- [ ] El diálogo alerta que la eliminación afectará al catálogo y sugiere desactivar si hay dependencias.
- [ ] **Caso Exitoso (Sin colaboradores asignados):**
  - [ ] Si el cargo no tiene colaboradores asociados, se elimina de la base de datos.
  - [ ] Se muestra Toast de confirmación (`"El cargo \"[Nombre]\" fue eliminado correctamente"`), se invalida la caché y se actualiza la tabla.
- [ ] **Caso Conflicto 409 (Con colaboradores asignados):**
  - [ ] Si el cargo está asignado a uno o más miembros del personal:
  - [ ] La Server Action captura el código `409` del backend.
  - [ ] Se muestra un Toast de alerta específico: `"No se puede eliminar \"[Nombre]\" porque tiene colaboradores asignados en el equipo. Puedes editarlo para desactivarlo."` (con duración extendida).
  - [ ] La interfaz se mantiene estable sin errores de consola no controlados.

---

## 7. Integración con el Módulo de Personal (Staff)

- [ ] **Selector Dinámico en Formulario de Personal (`StaffForm.tsx`):**
  - [ ] Al ingresar a `/personal/nuevo` o `/personal/[id]/edit`, el campo de texto libre anterior fue sustituido por un `<Select>`.
  - [ ] El selector consume el hook `useActivePositions()`.
  - [ ] **Solo muestra cargos activos (`isActive: true`)**: los cargos desactivados no aparecen como opción para nuevas asignaciones.
  - [ ] Al seleccionar una opción, se actualiza el nombre del cargo en el formulario y se sincroniza su `positionId` numérico.
- [ ] **Acceso Rápido de Creación:**
  - [ ] Junto a la etiqueta del campo se muestra el enlace `+ Crear cargo` que abre `/configuraciones/puestos/nuevo` en una nueva pestaña.
- [ ] **Soporte para Cargos Históricos:**
  - [ ] Si un colaborador existente posee un cargo que posteriormente fue desactivado o un texto libre legacy, el `<Select>` lo reconoce y muestra con el sufijo `(Histórico)`.
- [ ] **Manejo de Tenant sin cargos:**
  - [ ] Si la empresa no ha creado aún ningún puesto, el formulario degrada suavemente a un input asistido con advertencia y enlace directo a la configuración de puestos.
- [ ] **Tipos y Esquemas:**
  - [ ] `StaffMemberSchema` valida tanto `position: string` como `positionId: number` opcional.
  - [ ] Las Server Actions `createStaff` y `updateStaff` envían la carga sanitizada sin provocar errores de validación de backend.

---

## 8. Calidad de Código, Accesibilidad y UI/UX

- [ ] Componentes estilizados con tokens de diseño Shadcn UI y Tailwind CSS (`bg-card`, `border-border/50`, `text-muted-foreground`).
- [ ] Diálogos accesibles con soporte para tecla `Escape`, foco retenido y cierre al hacer clic fuera.
- [ ] Skeletons de carga consistentes en tamaño y forma con el contenido real.
- [ ] Componente `error.tsx` operativo con botón de recuperación (*"Intentar de nuevo"*).
- [ ] No existen textos quemados ni caracteres JSX sin escapar (`&quot;`, etc.).

---

## 9. Verificación Técnica Automatizada

- [x] **TypeScript Check:** `npx tsc --noEmit` finaliza con código de salida `0` (cero errores de compilación).
- [x] **Build de Producción:** `npm run build` genera con éxito todas las rutas estáticas y dinámicas del módulo:
  - `ƒ /configuraciones/puestos`
  - `ƒ /configuraciones/puestos/nuevo`
  - `ƒ /configuraciones/puestos/[id]/editar`
- [ ] **Pruebas Manuales de Ciclo Completo (E2E Manual):**
  - [ ] Crear un cargo "Operador de Limpieza".
  - [ ] Asignarlo a un colaborador nuevo en `/personal/nuevo`.
  - [ ] Intentar eliminar el cargo y verificar el bloqueo amigable con toast 409.
  - [ ] Desactivar el cargo y constatar que ya no figura en `/personal/nuevo`.
