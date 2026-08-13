# Definition of Done (DoD) - Módulo Clientes y Empresas (RFC-004)

Este documento detalla las pruebas y criterios de aceptación que deben cumplirse para dar por finalizada la implementación del Módulo de Clientes.

---

## 1. Navegación y Acceso
- [ ] En el menú lateral (Sidebar), existe una sección independiente llamada "Clientes" con el sub-ítem "Gestión de Clientes".
- [ ] Al hacer clic, navega correctamente a `/clientes`.
- [ ] El Breadcrumb superior refleja la ruta exacta: `Clientes > Gestión de Clientes`.

## 2. Gestión de Clientes (Ruta Principal `/clientes`)
- [ ] **Listado:** La tabla de clientes carga y muestra los clientes (Nombre/Razón Social, RUC, Tipo, Contacto, Acciones).
- [ ] **Filtros:**
  - [ ] Buscar por texto (RUC o nombre) actualiza los resultados.
  - [ ] Filtrar por Tipo (Persona Jurídica o Física) funciona correctamente.
  - [ ] La paginación funciona correctamente y muestra la cantidad real de registros.
- [ ] **Creación:**
  - [ ] El botón "Nuevo Cliente" redirige a `/clientes/nuevo`.
  - [ ] El formulario muestra campos condicionales:
    - [ ] **Persona Jurídica:** Pide Razón Social y Forma Societaria.
    - [ ] **Persona Física:** Pide Nombres, Apellidos y Fecha de Nacimiento.
  - [ ] Se validan los campos obligatorios (RUC, Tipo, Nombres/Razón Social).
  - [ ] Al guardar, redirige a la lista y muestra el Toast de éxito.
- [ ] **Edición:** 
  - [ ] El botón de Editar (lápiz) redirige a `/clientes/[id]/edit` con los datos cargados en el formulario.
  - [ ] Guardar los cambios actualiza el registro correctamente.
- [ ] **Eliminación (Soft Delete):**
  - [ ] El botón de Eliminar (basurero) abre un diálogo de confirmación (Shadcn AlertDialog).
  - [ ] Al confirmar, el cliente desaparece de la vista.

## 3. Detalle del Cliente (`/clientes/[id]`)
- [ ] Muestra un resumen visual con el Avatar (iniciales), Nombre y RUC en la columna izquierda.
- [ ] Muestra un panel de navegación por pestañas (Tabs): Datos Fiscales, Representantes, Establecimientos.
- [ ] **Datos Fiscales:** Se visualizan correctamente la Condición de IVA, Forma Societaria, y el Domicilio Fiscal completo.

## 4. Gestión de Representantes (Tab "Representantes")
- [ ] El botón "Agregar Representante" redirige a `/clientes/[id]/representantes/nuevo`.
- [ ] El formulario valida Nombre, Apellido, Documento y Cargo.
- [ ] El listado muestra los representantes como tarjetas (cards) con su rol y profesión.
- [ ] Funciona la edición de un representante existente (`/clientes/[id]/representantes/[repId]/edit`).
- [ ] Funciona la eliminación del representante desde la vista de tarjetas.

## 5. Gestión de Establecimientos / Sedes (Tab "Establecimientos")
- [ ] El botón "Agregar Sede" redirige a `/clientes/[id]/establecimientos/nuevo`.
- [ ] El formulario permite marcar si es la "Sede Central" (switch).
- [ ] Al crear, aparece en la lista con su dirección y contacto.
- [ ] El botón "Detalle" (ojo) redirige al dashboard específico del establecimiento (`/clientes/[id]/establecimientos/[estId]`).

## 6. Dashboard del Establecimiento (`/clientes/[id]/establecimientos/[estId]`)
- [ ] El breadcrumb indica correctamente "Clientes > [Nombre Cliente] > Sedes > [Nombre Sede]".
- [ ] La vista se divide en 3 secciones: Información de Sede (izquierda), Contratos (derecha superior), Personal Asignado (derecha inferior).

### 6.1 Gestión de Contratos
- [ ] El botón "Nuevo Contrato" redirige correctamente al formulario respectivo.
- [ ] Si se selecciona el tipo "Bolsa de Horas", el formulario despliega dinámicamente los campos "Total de Horas" y "Tarifa por Hora".
- [ ] El contrato guardado aparece en la lista con su respectivo "Estado" (Activo, Vencido, etc.) usando el `ContractStatusBadge`.

### 6.2 Asignación de Personal
- [ ] El desplegable muestra todos los colaboradores activos y disponibles (que no estén ya asignados a esta sede).
- [ ] Al seleccionar un colaborador y presionar "Asignar", el mismo aparece en la lista inferior y desaparece del desplegable.
- [ ] La acción de "Remover de la sede" desvincula al colaborador y lo vuelve a hacer disponible en el desplegable.

## 7. Diseño y Rendimiento
- [ ] La UI utiliza componentes consistentes (Shadcn UI, Tailwind CSS).
- [ ] No existen colores hardcodeados, todas las clases de color usan el design system (`bg-primary`, `text-muted-foreground`, etc).
- [ ] Los estados de carga (Loading/Spinners/Skeletons) se muestran mientras React Query procesa las peticiones y mientras Server Actions se ejecutan.
- [ ] Las validaciones de Zod muestran los errores debajo de cada campo del formulario.
