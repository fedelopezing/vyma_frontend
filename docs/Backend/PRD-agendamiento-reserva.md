# PRD: Módulo de Agendamiento, Programación y Reserva — Servicios Multi-Tenant

## 1. Visión General (Overview)

- **Objetivo del Producto:** Actuar como el núcleo centralizado para la gestión del tiempo y recursos bajo un esquema SaaS Multi-Tenant. Garantizar asignación eficiente, flexibilidad tarifaria (con trazabilidad financiera SIFEN) y el estricto cumplimiento de las normativas laborales (IPS/MTESS).
- **Audiencia Objetivo:** Tenants (empresas cliente), Administradores de Operaciones (Backoffice), Especialistas/Técnicos (Mobile), y Clientes finales.
- **Métricas de Éxito / KPIs:** Optimización en la utilización de recursos, cumplimiento de SLAs de llegada (Field Service), 0% de penalizaciones por asignar personal no regularizado (MTESS/IPS), precisión y auditoría del 100% en price overrides.

## 2. Contexto Multi-Tenant y Verticales

- **Aislamiento de Datos:** Separación estricta de datos (Reservas, Catálogo, Historial) por `tenant_id`. Las modificaciones de precios y registros de auditoría son inmutables y aislados por tenant.
- **Feature Flags / Configuración por Vertical:**
  - _Field Service:_ Activa "ventanas de tiempo", rutas, tracking GPS y validación de "En Camino" vía Geocerca.
  - _In-House:_ Activa visualización grid (recursos físicos como cabinas) y modo "Check-in Kiosk" en sucursal.
  - _Consultoría:_ Activa bloques horarios fijos y validación estricta de competencias (Starsoft HR).

## 3. Alcance Funcional (Scope)

### A. Backend NestJS (Este Proyecto)

- [ ] **Gestión de Citas (Reservas):** Endpoints CRUD (`POST /citas`, `PATCH /citas/{id}/reprogramar`) asegurando el "handshake" con el catálogo maestro y tenant validado (SUACE/VUE).
- [ ] **Motor de Disponibilidad:** Endpoint (`GET /disponibilidad`) que cruza la agenda libre, los requerimientos (certificaciones), y los hard constraints (solapamiento, estado legal IPS/MTESS).
- [ ] **Manejo de Estados de Reserva:** Endpoint (`PUT /citas/{id}/estado`) para transiciones del ciclo de vida con validaciones context-aware (ej. GPS check si es Field Service).
- [ ] **Motor de Tarifación y Override:** Lógica para heredar tarifa base del catálogo y permitir ajustes justificados, registrando todo en la tabla inmutable `ModificacionTarifaHistorial` (auditable vía `GET /citas/{id}/audit`).
- [ ] **Integración y Validación de Recursos:** Llamadas a Starsoft HR para validaciones en tiempo real de competencias y estado laboral activo (IPS/MTESS).

### B. Clientes Consumidores (Mobile / Web Admin / Portal)

- [ ] Panel web (Web Admin) para visualización de agendas en formato calendario/grid y reprogramaciones.
- [ ] Aplicación Móvil (Field Service) para tracking satelital, marcación de estados ("En Camino", "Completada"), geofencing, y reportes (evidencias).
- [ ] Kiosk App / Portal para check-in in-house.

### C. Fuera de Alcance (Out of Scope)

- [ ] Creación de servicios "on-the-fly" o ad-hoc durante el proceso de reserva; todos deben existir obligatoriamente en el catálogo maestro.
- [ ] Desarrollo del facturador final SIFEN dentro de este módulo (este módulo solo genera la Orden de Trabajo al completarse, la cual sirve como input al facturador Starsoft).

## 4. Ciclo de Vida y Máquina de Estados

- **Entidad Principal:** `ReservaServicio`
- **Matriz de Transiciones:**

| Estado Inicial        | Evento / Disparador   | Estado Final          | Regla / Validación Requerida                                               |
| :-------------------- | :-------------------- | :-------------------- | :------------------------------------------------------------------------- |
| `CREADA`              | Registro inicial      | `BORRADOR`            | Handshake con catálogo (tarifa base). Aún sin recursos bloqueados.         |
| `BORRADOR`            | Asignación confirmada | `CONFIRMADA`          | Valida disponibilidad, elegibilidad (Starsoft) y estado legal (IPS/MTESS). |
| `CONFIRMADA`          | Traslado o presencia  | `EN_CAMINO_O_CHECKIN` | Field Service: Geofencing/GPS. In-House: Check-in en Kiosk.                |
| `EN_CAMINO_O_CHECKIN` | Inicio del servicio   | `EN_EJECUCION`        | Cronometrado de inicio.                                                    |
| `EN_EJECUCION`        | Cierre técnico        | `COMPLETADA`          | Dispara la generación de Orden de Trabajo para facturación.                |
| `[CUALQUIERA]`        | Anulación             | `CANCELADA`           | Motivo de cancelación obligatorio.                                         |
| `[CUALQUIERA]`        | Ajuste de tiempo      | `REPROGRAMADA`        | Nueva validación de disponibilidad de los recursos. Log en historial.      |

## 5. Reglas de Negocio (Business Rules)

- **Regla 1 (Validación de Elegibilidad y Legalidad - Hard Constraints):** El sistema bloqueará toda asignación si el colaborador tiene solapamiento de horario (en `DetalleAgenda`), no posee las certificaciones requeridas, o si su inscripción patronal (IPS REI) o planillas (MTESS REGOBPAT) no están vigentes en el módulo de RRHH.
- **Regla 2 (Tarifación Inmutable - Price Override):** Toda alteración al precio base (comercial, urgencia, logística, estado) requiere justificación. Se debe generar un registro inmutable en `ModificacionTarifaHistorial` (Precio Original, Precio Final, Usuario, Motivo) para conciliación.
- **Regla 3 (Integridad del Catálogo):** La Reserva requiere un "lookup" obligatorio de un servicio existente en el catálogo. No existen servicios ad-hoc sin registro previo.
- **Regla 4 (Cumplimiento Onboarding de Tenant):** Para instanciar reservas, el tenant debe haber completado el grounding legal: validación SUACE/VUE (Formularios 1/2), SET al día (RUC válido, Constancia activa) y Declaración de Renta validada al año N-1.

## 6. Requerimientos No Funcionales (NFR)

- **Seguridad:** Aislamiento de datos estricto por `tenant_id`. Autenticación y Autorización basada en RBAC para roles operativos (`SUPER_ADMIN`, `TENANT_ADMIN`, `MANAGER`, `OPERATOR`).
- **Rendimiento:** El motor de búsqueda `/disponibilidad` debe ser altamente performante mediante el uso de índices adecuados para ventanas de tiempo y geolocalización.
- **Resiliencia:** Las operaciones de reserva (creación, asignación) deben estar envueltas en transacciones ACID. El log de cambios tarifarios debe confirmarse atómicamente con la actualización del precio.
- **Auditoría:** Trazabilidad total (log inmutable) para propósitos contables (SIFEN).

## 7. Criterios de Aceptación (User Stories - Formato Gherkin)

### Historia 1: Asignación Exitosa y Cumplimiento de Reglas

- **Dado que** un operador (Tenant Admin) intenta asignar una cuadrilla a una reserva en estado `BORRADOR`,
- **Cuando** se envía la petición de asignación a los colaboradores seleccionados,
- **Y** todos los colaboradores tienen su IPS y MTESS vigente en Starsoft, sin solapamientos horarios,
- **Entonces** el sistema procesa la asignación, bloquea el respectivo slot en `DetalleAgenda` y cambia el estado de la reserva a `CONFIRMADA`.

### Historia 2: Rechazo por Incumplimiento Laboral (Hard Constraint)

- **Dado que** se intenta asignar un especialista a una reserva In-House,
- **Cuando** el sistema valida contra Starsoft HR y detecta que el registro IPS (Sistema REI) del colaborador está inactivo o vencido,
- **Entonces** el sistema rechaza la asignación con un error HTTP (`409 Conflict` o `422 Unprocessable Entity`), retorna un mensaje detallado sobre el bloqueo por incumplimiento MTESS/IPS, y la reserva permanece en estado `BORRADOR`.

### Historia 3: Trazabilidad en Modificación de Tarifas

- **Dado que** una reserva fue inicializada con una "Tarifa Base" de 100.000 Gs,
- **Cuando** el usuario aplica un ajuste justificado por 'Urgencia' (+20%), actualizando la reserva,
- **Entonces** la "Tarifa Efectiva" pasa a ser 120.000 Gs, y el sistema genera atómicamente un registro inmutable en `ModificacionTarifaHistorial` vinculando el UUID de la reserva, registrando `Precio_Original` (100.000), `Precio_Final` (120.000) y el `Motivo_ID` (Urgencia).
