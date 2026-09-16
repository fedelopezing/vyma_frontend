# PRD: Módulo de Puestos y Cargos — Fase 1: PyMEs Multi-Tenant

## 1. Visión General (Overview)

- **Objetivo del Producto:** Reemplazar el campo `varchar` de cargos en la tabla `staff` por un modelo relacional y dinámico de "Puestos/Cargos". Esto permite que cada pequeña empresa (Tenant) defina su propia nomenclatura operativa (ej. "Lashista", "Personal de Limpieza") y sienta las bases técnicas para futuras reglas empresariales complejas.
- **Audiencia Objetivo:** Propietarios, Administradores y Gerentes de pequeñas empresas (Tenants) que necesitan organizar jerárquica y funcionalmente a su equipo.
- **Métricas de Éxito / KPIs:** Migración exitosa del 100% de los datos `varchar` al nuevo esquema relacional; 0 impacto negativo o fricción en la pantalla de creación de nuevos empleados.

## 2. Contexto Multi-Tenant y Verticales

- **Aislamiento de Datos:** La nueva entidad `positions` debe aislarse estrictamente por `tenant_id`. La empresa de limpieza "Biolimpieza" nunca debe ver el cargo "Manicurista" del spa "Natinails".
- **Feature Flags / Configuración por Vertical:** Para esta Fase 1, se aplica un modelo universal plano y simplificado. Todas las verticales utilizan el mismo modelo básico sin exigencias de certificaciones complejas.

## 3. Alcance Funcional (Scope)

### A. Backend NestJS (Este Proyecto)

- [ ] **Módulo `Positions`:** CRUD completo (Crear, Leer, Actualizar, Eliminar/Soft-Delete) de cargos por Tenant.
- [ ] **Atributos Básicos:** `name` (ej. "Lashista"), `description` (opcional), `is_active` (boolean).
- [ ] **Actualización Entidad `Staff`:** Reemplazar la columna `position: varchar` por una relación `@ManyToOne` hacia la nueva entidad `Position` (columna `position_id`).
- [ ] **Migración de Datos Existentes:** Script o Migración de TypeORM que lea los `varchar` actuales en `staff`, extraiga los valores únicos, cree los registros correspondientes en la tabla `positions` para cada `tenant_id`, y asigne los `position_id` correspondientes a cada miembro del staff.

### B. Clientes Consumidores (Mobile / Web Admin / Portal)

- [ ] **Panel Web Admin:** Nueva pantalla de "Configuración de Puestos" para gestionar el catálogo propio de la empresa.
- [ ] **Formulario de Staff:** Reemplazar el input de texto libre por un selector (dropdown) dinámico que consulte los Puestos activos del Tenant.

### C. Fuera de Alcance (Out of Scope - Postergado para Fase 2 / Enterprise)

- [ ] Validaciones estrictas gubernamentales (MTESS, SUACE, IPS, REI/REGOBPAT).
- [ ] Matrices de Riesgo y requerimientos de Equipamiento de Protección Personal (EPP).
- [ ] Exigencia de número de registro profesional (crítico para salud médica, pero fuera del MVP de pequeños spas/agencias).
- [ ] Mapeo transversal jerárquico complejo entre múltiples sucursales físicas de una misma empresa.

## 4. Ciclo de Vida y Máquina de Estados

- **Entidad Principal:** `Position` (Puesto / Cargo)
- **Matriz de Transiciones:**
  | Estado Inicial | Evento / Disparador             | Estado Final | Regla / Validación Requerida                                                                                                                          |
  | :------------- | :------------------------------ | :----------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `ACTIVE`       | Administrador inactiva el cargo | `INACTIVE`   | Un cargo inactivo deja de aparecer en el dropdown al crear un nuevo miembro del staff. Los miembros actuales mantienen el cargo de forma referencial. |
  | `INACTIVE`     | Administrador reactiva el cargo | `ACTIVE`     | Vuelve a estar disponible para nuevas asignaciones.                                                                                                   |

## 5. Reglas de Negocio (Business Rules)

- **Regla 1 (Aislamiento Multi-Tenant):** Un administrador solo puede recuperar, crear, actualizar o eliminar cargos que estén asociados a su `tenant_id`.
- **Regla 2 (Unicidad por Empresa):** No pueden existir dos cargos con exactamente el mismo nombre (ignorando mayúsculas/minúsculas) dentro de un mismo `tenant_id`.
- **Regla 3 (Integridad Referencial y Borrado):** Si un cargo está actualmente asignado a uno o más empleados (Staff), no se puede eliminar físicamente de la base de datos (Hard Delete). En su lugar, el sistema exigirá utilizar desactivación lógica (`is_active: false` o Soft Delete).

## 6. Requerimientos No Funcionales (NFR)

- **Seguridad:** Los endpoints de escritura (`POST`, `PATCH`, `DELETE`) de la API de cargos deben estar restringidos exclusivamente a usuarios con roles `TENANT_ADMIN` o `MANAGER`.
- **Rendimiento:** Las consultas al listado de cargos deben estar optimizadas con un índice compuesto en la base de datos: `INDEX(tenant_id, is_active)`.
- **Resiliencia (Data Migration):** La migración de datos que transformará los actuales `varchar` a IDs relacionales debe encapsularse en una única transacción SQL atómica (`QueryRunner` transaction) para poder aplicar rollback en caso de fallo.

## 7. Criterios de Aceptación (User Stories - Formato Gherkin)

### Historia 1: Catálogo propio por empresa

- **Dado que** soy la administradora del Spa "Natinails" (`tenant_A`),
- **Cuando** creo el cargo "Lashista",
- **Entonces** el sistema guarda el registro asociado a mi empresa y este cargo jamás es visible para el gerente de "Biolimpieza" (`tenant_B`).

### Historia 2: Asignación limpia y controlada a nuevo empleado

- **Dado que** soy el gerente de "Daisa" registrando a un nuevo integrante del equipo,
- **Cuando** despliego la lista de opciones en el campo "Cargo/Puesto",
- **Entonces** solo visualizo los cargos activos registrados para mi empresa (ej. "Atención al cliente", "Vendedor") y el sistema guarda el ID relacional de mi selección en el perfil del empleado.

### Historia 3: Prevención de cargos duplicados

- **Dado que** mi empresa de limpieza ya tiene registrado el cargo "Gerente",
- **Cuando** intento crear un nuevo cargo llamado "gerente" o " GERENTE ",
- **Entonces** la API backend detecta la duplicidad y rechaza la petición con un error `409 Conflict` (o `400 Bad Request`), indicando "El cargo ya existe en tu organización".
