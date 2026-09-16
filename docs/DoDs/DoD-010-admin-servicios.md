# Definition of Done (DoD) - Módulo de Servicios (RFC-010)

Este documento detalla la lista de pruebas funcionales, validaciones de negocio y criterios de aceptación requeridos para validar y dar por finalizada la implementación del **Módulo de Servicios (Catálogo)** en el Panel Administrativo de Vyma Next.js (`(admin)/configuraciones/servicios`).

---

## 1. Navegación y Acceso

- [ ] En el menú lateral (Sidebar), aparece la sección colapsable **"Configuraciones"** con el ícono de ajustes (`Settings2`), visible para roles autorizados (`TENANT_ADMIN`, `MANAGER` o SuperAdmin).
- [ ] Al desplegar "Configuraciones", se muestran los sub-ítems:
  - [ ] **"Servicios"** (`/configuraciones/servicios`)
  - [ ] **"Profesionales"** (`/configuraciones/profesionales`)
- [x] Al hacer clic en "Servicios", la aplicación navega sin recargar a `/configuraciones/servicios`.
- [ ] El `ModuleBreadcrumb` superior muestra la jerarquía dinámica: `Configuraciones > Servicios`.
- [ ] El layout del módulo conserva la consistencia visual y padding responsivo con el resto del panel admin.

---

## 2. Catálogo Principal de Servicios (`/configuraciones/servicios`)

- [ ] **Renderizado de Tabla:** La tabla carga correctamente mostrando las columnas:
  - [ ] **Servicio:** Nombre destacado con enlace directo a la vista de detalle y descripción truncada con tooltip.
  - [ ] **Duración:** Duración estándar estimada en minutos (`XX min`).
  - [ ] **Precio Sugerido:** Formateado automáticamente en moneda nacional Guaraníes (`Gs. XXX.XXX`) vía `formatCurrency`.
  - [ ] **Estado:** Badge semántico (`ServiceStatusBadge`) indicando estado Activo (verde) o Inactivo (neutro).
  - [ ] **Acciones:** Botón de ver detalle (ojo), botón de edición (lápiz) y botón de eliminación (basurero).
- [ ] **Búsqueda en Tiempo Real:**
  - [ ] El input de búsqueda filtra la lista de servicios por nombre.
  - [ ] La búsqueda no reinicia la navegación ni causa parpadeos de interfaz.
- [ ] **Filtro por Estado:**
  - [ ] El selector de estado permite conmutar entre: _Todos los estados_, _Solo Activos_ y _Solo Inactivos_.
  - [ ] Al combinar búsqueda y filtro de estado, la lista responde de forma consistente.
- [ ] **Estados de Carga y Vacío:**
  - [ ] En la carga inicial o transición lenta se muestran los skeletons (`TableSkeleton`).
  - [ ] Si la búsqueda no arroja coincidencias, se despliega una tarjeta de estado vacío con opción para limpiar filtros.
  - [ ] Si el tenant no tiene servicios registrados, se muestra el estado vacío invitando a crear el primer servicio.

---

## 3. Creación de Servicio (`/configuraciones/servicios/nuevo`)

- [ ] El botón **"Nuevo Servicio"** en la barra de herramientas redirige a `/configuraciones/servicios/nuevo`.
- [ ] El Breadcrumb refleja la ruta: `Configuraciones > Servicios > Nuevo Servicio`.
- [ ] **Validación de Formulario (React Hook Form + Zod):**
  - [ ] Campo **Nombre**: obligatorio, mínimo 1 carácter (sin solo espacios en blanco).
  - [ ] Campo **Descripción**: obligatorio, mínimo 1 carácter.
  - [ ] Campo **Duración Estimada**: número entero positivo (> 0). Se muestra en tiempo real la equivalencia en horas y minutos.
  - [ ] Campo **Precio Base Sugerido**: número mayor o igual a 0. Se muestra en tiempo real la equivalencia formateada en Guaraníes (`Gs.`).
  - [ ] Los mensajes de error de validación aparecen debajo de cada campo correspondiente si no se cumplen las restricciones.
- [ ] **Persistencia y Feedback:**
  - [ ] Al presionar "Crear Servicio", el botón muestra estado de carga (`Loader2` spinner con texto "Guardando...").
  - [ ] Al completarse con éxito, se muestra un Toast de confirmación (`"Servicio creado exitosamente"`), se invalida la caché de React Query y se redirige a `/configuraciones/servicios`.
  - [ ] El nuevo servicio aparece inmediatamente en la tabla del catálogo.

---

## 4. Detalle del Servicio (`/configuraciones/servicios/[id]`)

- [ ] Al hacer clic sobre el nombre del servicio o en el botón "Ver detalle" (ojo), redirige a `/configuraciones/servicios/[id]`.
- [ ] El Breadcrumb refleja la ruta: `Configuraciones > Servicios > [Nombre del Servicio]`.
- [ ] La metadata dinámica del navegador (`<title>`) se resuelve como `[Nombre] | Catálogo de Servicios | Vyma Admin`.
- [ ] **Tarjeta Principal de Identidad:**
  - [ ] Muestra el ícono representativo, nombre del servicio, badge de estado (Activo/Inactivo) y badge del Tenant.
  - [ ] Muestra barra de acciones rápidas: botón "Volver" (al catálogo), botón "Editar Servicio" y botón "Eliminar".
- [ ] **Cuadrícula de Métricas Clave:**
  - [ ] Tarifa Base Sugerida formateada en Guaraníes.
  - [ ] Tiempo Estándar en minutos y desglose amigable en horas.
  - [ ] Estado de Disponibilidad operativa.
  - [ ] Fecha de Registro y última actualización.
- [ ] **Alcance y Ficha Técnica:**
  - [ ] Sección con la descripción completa y formateada del servicio.
  - [ ] Banner informativo sobre la relación con contratos recurrentes (RFC-023) y turnos.
  - [ ] Ficha técnica con el ID del sistema, modelo de aplicación y modo de facturación.
- [ ] **Control de 404:** Si el ID no existe en la base de datos, el servidor ejecuta `notFound()` presentando la pantalla 404 personalizada.

---

## 5. Edición de Servicio (`/configuraciones/servicios/[id]/editar`)

- [ ] Al hacer clic en el botón de edición de una fila o desde la vista de detalle, redirige a `/configuraciones/servicios/[id]/editar`.
- [ ] El Breadcrumb refleja la ruta dinámica: `Configuraciones > Servicios > [Nombre del Servicio] > Editar`.
- [ ] La metadata dinámica del navegador (`<title>`) se resuelve correctamente como `Editar [Nombre] | Servicios | Vyma Admin`.
- [ ] **Carga de Datos Existentes:**
  - [ ] El formulario se inicializa con los valores actuales del servicio (nombre, descripción, duración, precio y estado).
  - [ ] Si el ID del servicio no existe o es inválido, el servidor ejecuta `notFound()` mostrando la página 404 personalizada.
- [ ] **Conmutación de Estado (Switch):**
  - [ ] En modo edición se encuentra visible el switch de **Estado del Servicio** (Activo / Inactivo).
  - [ ] Permite desactivar un servicio sin eliminarlo de la base de datos.
- [ ] **Persistencia de Cambios:**
  - [ ] Al presionar "Guardar Cambios", se invoca la Server Action `updateService`.
  - [ ] Se muestra Toast de éxito y se redirige al catálogo con los datos actualizados.

---

## 6. Eliminación y Manejo de Restricciones (Soft/Hard Delete)

- [ ] Al hacer clic en el botón de eliminar, se abre un diálogo de confirmación modal (`DeleteServiceDialog` / Shadcn `AlertDialog`).
- [ ] El diálogo informa claramente las consecuencias de la eliminación y solicita confirmación explícita.
- [ ] **Eliminación Exitosa:**
  - [ ] Si el servicio no está vinculado a contratos ni agendamientos, se elimina correctamente.
  - [ ] El diálogo se cierra, se dispara el Toast de éxito y la fila desaparece de la tabla.
- [ ] **Control de Error 409 (Restricción referencial por contratos asociados):**
  - [ ] Si el backend rechaza la eliminación con código `409 Conflict` (debido a `ON DELETE RESTRICT` por tener contratos o turnos asociados), el diálogo o toast alerta al usuario explicando que el servicio está vinculado a contratos activos y recomienda desactivarlo en lugar de borrarlo.
  - [ ] La aplicación no se bloquea ni genera excepciones no controladas.

---

## 7. Control de Duplicados (Restricción UNIQUE)

- [ ] Si se intenta crear o renombrar un servicio con un nombre idéntico a otro ya existente dentro de la misma empresa (`UNIQUE(companyId, name)`):
  - [ ] El backend responde con `409 Conflict`.
  - [ ] El frontend captura el código y despliega un Toast informativo: `"Ya existe un servicio con este nombre en la empresa."`.
  - [ ] El usuario permanece en el formulario sin perder los datos ingresados para poder corregir el nombre.

---

## 8. Diseño, Estética y Experiencia de Usuario (Aesthetics)

- [ ] La interfaz utiliza la paleta de tokens semánticos de Shadcn UI y Tailwind CSS (`bg-card`, `text-foreground`, `border-border/50`).
- [ ] Los micro-estados e interacciones (hover, focus, disabled) tienen transiciones suaves (`transition-colors`, `transition-all`).
- [ ] No existen textos quemados ni caracteres especiales sin escapar en JSX.
- [ ] La pantalla de error del módulo (`error.tsx`) captura fallos imprevistos y provee un botón de reintento (`reset()`).

---

## 9. Verificación Técnica Automatizada

- [ ] `npm run build` ejecuta y finaliza con código de salida 0 (cero errores de TypeScript ni discrepancias de tipado en React 19).
- [ ] Las rutas `/configuraciones/servicios`, `/configuraciones/servicios/nuevo`, `/configuraciones/servicios/[id]` y `/configuraciones/servicios/[id]/editar` se generan y optimizan sin fallos.
- [ ] El grafo de conocimiento de la aplicación se encuentra sincronizado con `graphify update .`.
