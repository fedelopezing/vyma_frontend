# 📊 Resumen Ejecutivo: Módulo de Clientes (`ClientsModule`)

---

### 1. Propósito y Alcance del Módulo

El **Módulo de Clientes (`ClientsModule`)** centraliza la gestión de las cuentas corporativas, comerciales y operativas a las que la empresa presta servicios (enfocado inicialmente en servicios recurrentes de limpieza y mantenimiento tercerizado).

Está diseñado bajo un modelo de datos jerárquico adaptado a la legislación fiscal, catastral y laboral de **Paraguay** (DNIT, SET, VUE, RIEL), con soporte nativo de geocercas para control de operaciones en campo.

---

### 2. Jerarquía y Relaciones del Modelo de Datos

```mermaid
erDiagram
    Company ||--o{ Client : "posee (multi-tenant)"
    Client ||--o{ ClientRepresentative : "tiene representantes legales (1:N)"
    Client ||--o{ Establishment : "opera en sedes/sucursales (1:N)"

    Establishment ||--o{ Contract : "acuerda contratos comerciales (1:N)"
    Establishment ||--o{ StaffEstablishmentAssignment : "tiene personal asignado (1:N)"
    StaffMember ||--o{ StaffEstablishmentAssignment : "es asignado a"
```

---

### 3. Entidades Principales y su Rol en el Negocio

#### A. Cliente (`Client`) — La Entidad Tributaria y Legal (Raíz)

Es la persona física o jurídica que contrata los servicios y a quien se le emite la facturación legal.

- **Aislamiento Multi-Tenant**: Vinculado directamente a `companyId` (la empresa dueña del registro).
- **Identificación Fiscal (PY)**: RUC con dígito verificador normalizado, Razón Social, Nombre de Fantasía y Condición Tributaria (`IVA_10`, `IVA_5`, `EXENTO`).
- **Tipología y Personería**:
  - `PERSONA_FISICA`: Unipersonales, EIRL, sucesiones.
  - `PERSONA_JURIDICA`: SA, SRL, Sucursales del exterior, Simple.
- **Domicilio Fiscal**: Departamento, distrito, localidad, barrio y dirección física declarada.
- **Ciclo de Vida**: Soporta borrado lógico (`deletedAt`). Al eliminar un cliente, se eliminan en cascada sus establecimientos y representantes asociados.

---

#### B. Representantes (`ClientRepresentative`) — La Capa Legal y Humana

Personas físicas facultadas formalmente para obligar a la empresa o representarla legalmente ante contratos y autoridades.

- **Vínculo**: `Client` $\rightarrow$ `ClientRepresentative` (relación `1:N`).
- **Roles de Representación**: `PROPIETARIO`, `GERENTE`, `SOCIO`, `APODERADO`.
- **Identificación**: Tipo y número de documento (Cédula paraguaya, pasaporte, RUC), nacionalidad, estado civil y género.
- **Perfil y Mandatos**: Profesión, número de registro profesional y fechas de vigencia del cargo (`roleStartDate`, `roleEndDate`) para emitir alertas tempranas de vencimiento de poderes.
- **Composición Societaria**: Si el rol es `SOCIO`, registra cantidad de cuotas/acciones, valor nominal y monto accionario total (requisito oficial para trámites VUE / RIEL).

---

#### C. Establecimientos (`Establishment`) — La Capa Operativa y Geográfica

Sedes físicas, sucursales, plantas o edificios donde efectivamente se prestan los servicios. Un cliente corporativo (ej. un banco o cadena de tiendas) tiene un único RUC (`Client`), pero múltiples puntos de atención (`Establishment`).

- **Vínculo**: `Client` $\rightarrow$ `Establishment` (relación `1:N`).
- **Casa Matriz**: Identificador `isHeadquarters: boolean` para distinguir la sede principal de sucursales secundarias.
- **Geolocalización y Geocercas Operativas**:
  - `latitude`, `longitude` y `geofenceRadiusMeters` (radio en metros).
  - Permite a la aplicación móvil de asistencia validar que los colaboradores se encuentren dentro del perímetro del cliente al marcar entrada y salida.
- **Datos Catastrales (PY)**: Cuenta Corriente Catastral, Nro. de Padrón y Nro. de Finca (requerido para licitaciones y habilitaciones VUE).
- **Reglas Operativas**: Horarios de acceso permitidos (`accessSchedules`) y lista de EPP requerida (`requiredPpe`) para ingresar al establecimiento.

---

### 4. Entidades Operativas que Dependen del Establecimiento

La sede física es el punto de convergencia entre lo comercial y los recursos humanos:

#### 1. Contratos Comerciales (`Contract`)

- **Vínculo**: `Establishment` $\rightarrow$ `Contract` (`1:N`).
- **Modalidad**:
  - `ABONO_FIJO`: Servicio mensual continuo con monto fijo pactado (`monthlyAmount` en `PYG`).
  - `BOLSA_HORAS`: Paquete de horas contratadas con tarifa horaria (`hoursBundleTotal`, `hourlyRate`).
  - `EVENTO_ADICIONAL`: Servicios extraordinarios o limpiezas especiales puntuales.
- **Estado y Vigencia**: Control de estados (`ACTIVO`, `VENCIDO`, `RENOVANDO`, `CANCELADO`), fecha de inicio y fecha de terminación (o indefinido).

#### 2. Asignación de Personal (`StaffEstablishmentAssignment`)

- **Vínculo**: Tabla relacional entre `Establishment` y `StaffMember` (`StaffModule`).
- **Función**: Asigna qué personal de limpieza/mantenimiento está destacado en cada establecimiento, con período de vigencia (`startDate`, `endDate`).
- **Propósito**: Garantizar la cobertura operativa de puestos, control de asistencia en la sede correspondiente y cálculo de rentabilidad por cliente.

---

### 5. Resumen de Responsabilidades

| Nivel                   | Entidad                | Pregunta de Negocio que Resuelve                                    |
| :---------------------- | :--------------------- | :------------------------------------------------------------------ |
| **Legal / Fiscal**      | `Client`               | _¿A quién le emitimos la factura legal y cobramos los servicios?_   |
| **Poderes / Firmas**    | `ClientRepresentative` | _¿Quién es el apoderado legal que firma los contratos?_             |
| **Operaciones / Sedes** | `Establishment`        | _¿En qué lugar físico se realiza el trabajo y cuál es su geocerca?_ |
| **Comercial / Cobros**  | `Contract`             | _¿Cuánto se factura y bajo qué condiciones en esa locación?_        |
| **Recursos Humanos**    | `StaffAssignment`      | _¿Qué colaboradores de nuestro equipo deben acudir a esa sede?_     |

---

### 6. Seguridad y Multi-Tenancy

- **Aislamiento Estricto**: Protegido por `TenantGuard` y `@ActiveCompanyId()`. Ninguna empresa puede ver ni modificar clientes o establecimientos de otro tenant.
- **Feature Flagging**: Habilitado dinámicamente mediante `CompanyModule.CLIENTS` a través de `ModuleAccessGuard`.
- **Roles Autorizados**: Exclusivo para roles `ADMIN` y `MANAGER`.
