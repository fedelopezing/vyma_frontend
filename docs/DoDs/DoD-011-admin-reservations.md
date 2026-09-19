# Definition of Done (DoD) - Módulo de Agendamiento y Reservas (RFC-011)

Este documento detalla la lista exhaustiva de pruebas funcionales, validaciones de negocio y criterios de aceptación requeridos para certificar y dar por finalizada la implementación del **Módulo de Agendamiento y Reservas (Reservations)** en el Panel Administrativo de Vyma Next.js (`(admin)/reservas`).

---

## 1. Navegación y Estructura de Acceso

- [x] **Menú Lateral (Sidebar):**
  - [x] Aparece visible el ítem **"Reservas"** con enlace a `/reservas` e ícono alusivo (`CalendarCheck2`).
  - [x] El acceso está habilitado para roles autorizados (`TENANT_ADMIN`, `MANAGER`, `OPERATOR` y SuperAdmin).
- [x] **Rutas y Breadcrumbs:**
  - [x] Al hacer clic en "Reservas", la aplicación navega sin recarga completa a `/reservas`.
  - [x] El `ModuleBreadcrumb` superior muestra la jerarquía dinámica: `Reservas` y subpáginas (`Nueva Reserva`, `Detalle de Reserva`, `Reprogramar`).
- [x] **Consistencia de Layout:**
  - [x] El layout del módulo (`layout.tsx`) mantiene el espaciado responsivo y estética visual uniforme con el resto del panel administrativo.

---

## 2. Catálogo Principal de Reservas (`/reservas`)

- [x] **Renderizado Inicial (RSC):**
  - [x] La página carga mediante Server Component (`page.tsx`) llamando a `getReservations()`.
  - [x] En transiciones y carga lenta se renderiza el esqueleto de carga (`TableSkeleton` y `loading.tsx`).
- [x] **Columnas de la Tabla:**
  - [x] **Referencia / ID:** Muestra `publicRef` en `font-mono` con enlace al detalle.
  - [x] **Servicio:** Nombre del servicio y duración estimada.
  - [x] **Cliente / Establecimiento:** Razón social del cliente, RUC y nombre del establecimiento si aplica.
  - [x] **Fecha / Horario:** Formateada en español con fecha y hora de inicio/fin.
  - [x] **Estado:** Badge semántico (`ReservationStatusBadge`) con paleta de 7 estados (DRAFT, CONFIRMED, EN_ROUTE, IN_PROGRESS, COMPLETED, RESCHEDULED, CANCELLED).
  - [x] **Precio:** Base y efectivo formateados en moneda correspondiente (PYG / USD).
  - [x] **Acciones:** Dropdown contextual para ver detalle, reasignar staff, reprogramar o cancelar.
- [x] **Filtros y Búsqueda Dinámica:**
  - [x] Filtro reactivo por estado (`ReservationStatus`).
  - [x] Filtro por rango de fechas (`scheduledAtFrom`, `scheduledAtTo`).
  - [x] Paginación dinámica con selector de registros y cambio de página fluido (`placeholderData: (prev) => prev`).
- [x] **Estados Vacíos (Empty States):**
  - [x] Si los filtros no arrojan resultados, tarjeta explicativa con botón para limpiar filtros.
  - [x] Si la empresa no tiene reservas registradas, empty state inicial con botón CTA: *"Crear primera reserva"*.

---

## 3. Wizard de Creación de Reserva (`/reservas/nueva`)

- [x] **Estructura en 3 Pasos:**
  - [x] **Paso 1: Selección de Servicio:** Selección del catálogo de servicios activos con precio y duración.
  - [x] **Paso 2: Cliente y Establecimiento:** Selección del cliente y sucursal/establecimiento opcional.
  - [x] **Paso 3: Fecha, Horario y Disponibilidad:** Selección de fecha/hora, cálculo automático de horario fin y panel de colaboradores disponibles en tiempo real.
- [x] **Validación con React Hook Form + Zod (`CreateReservationSchema`):**
  - [x] Impide avanzar sin completar los campos obligatorios.
  - [x] Valida que la fecha programada sea válida.
- [x] **Persistencia y Feedback:**
  - [x] Al confirmar, crea la reserva en estado `DRAFT`.
  - [x] Muestra notificación Toast exitosa y redirige al detalle de la reserva creada (`/reservas/[id]`).

---

## 4. Detalle de Reserva y Acciones Operativas (`/reservas/[id]`)

- [x] **Layout y Métricas:**
  - [x] Cabecera con `publicRef`, fecha de creación y badge de estado prominente.
  - [x] Tarjetas con información del servicio, cliente, ubicación/establecimiento y montos (base vs efectivo).
- [x] **Asignación de Personal (`AssignStaffDialog`):**
  - [x] Modal para asignar colaboradores disponibles con rol (`LEAD` u `OPERATIVE`).
  - [x] Manejo de errores de solapamiento o cumplimiento IPS/MTESS (códigos 409 / 422).
  - [x] Lista visual del staff asignado con indicador de rol.
- [x] **Máquina de Estados (`StatusTransitionPanel`):**
  - [x] Solo muestra las transiciones válidas según el estado actual (FSM).
  - [x] Si la transición es `CANCELLED`, solicita obligatoriamente el motivo de cancelación.
  - [x] Actualización inmediata de la interfaz tras cambiar de estado.
- [x] **Ajuste de Precio con Auditoría (`PriceOverrideDialog` y `PriceAuditTimeline`):**
  - [x] Permite a administradores ajustar el precio efectivo con motivo obligatorio (`COMMERCIAL`, `URGENCY`, `LOGISTICS`, `ITEM_CONDITION`).
  - [x] Registro inmutable visualizado cronológicamente en `PriceAuditTimeline`.
- [x] **Reprogramación (`/reservas/[id]/reprogramar`):**
  - [x] Permite seleccionar nueva fecha/hora verificando solapamiento de staff.

---

## 5. Control de Errores y Calidad Técnica

- [x] `unstable_rethrow(error)` implementado en todos los Server Actions mediante `handleActionError`.
- [x] Tipos TypeScript estrictos y sincronizados con el backend NestJS.
- [x] Compilación TypeScript limpia (`tsc --noEmit` sin errores).
