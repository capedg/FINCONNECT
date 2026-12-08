# Base de datos

Documentación del esquema **real** de Fincconect, generado por las migraciones de `database/migrations/`. Todo lo descrito aquí sale de esos archivos y de los modelos de `app/Models/`.

## 1. Motor, nombre y entornos

| Entorno | Motor | Base de datos | Cómo se configura |
|---|---|---|---|
| Desarrollo rápido | **SQLite 3** | `database/database.sqlite` | `DB_CONNECTION=sqlite` |
| XAMPP | **MariaDB 10.4** (MySQL compatible) | `finconnect` | `DB_CONNECTION=mysql`, puerto 3306 |
| Docker (Ejes 1–4) | **MySQL 8.0** maestro + réplica, detrás de **ProxySQL** | `finconnect` | `DB_CONNECTION=mysql`, puerto 6033 |
| Pruebas automáticas | SQLite en memoria | `:memory:` | `phpunit.xml` |

El esquema es el mismo en todos los motores porque se crea con las migraciones de Laravel (no hay SQL específico de un motor). Codificación en MySQL: `utf8mb4` / `utf8mb4_unicode_ci` (valores por defecto de `config/database.php`).

## 2. Diagrama entidad-relación

Tablas de negocio (las tablas técnicas de Laravel se describen en la sección 5).

```mermaid
erDiagram
    planes ||--o{ organizaciones : "plan_id"
    organizaciones ||--o{ usuarios : "organizacion_id"
    organizaciones ||--o{ profesionales : "organizacion_id"
    organizaciones ||--o{ clientes : "organizacion_id"
    organizaciones ||--o{ servicios : "organizacion_id"
    organizaciones ||--o{ disponibilidades : "organizacion_id"
    organizaciones ||--o{ bloqueos_disponibilidad : "organizacion_id"
    organizaciones ||--o{ citas : "organizacion_id"
    organizaciones ||--o{ historial_citas : "organizacion_id"
    organizaciones ||--o{ registro_actividad : "organizacion_id"
    usuarios ||--o{ organizaciones : "aprobada_por"
    usuarios ||--o| profesionales : "user_id"
    usuarios ||--o{ clientes : "user_id"
    usuarios ||--o{ historial_citas : "user_id"
    usuarios ||--o{ registro_actividad : "user_id"
    profesionales ||--o{ profesional_servicio : "profesional_id"
    servicios ||--o{ profesional_servicio : "servicio_id"
    profesionales ||--o{ disponibilidades : "profesional_id"
    profesionales ||--o{ bloqueos_disponibilidad : "profesional_id"
    profesionales ||--o{ citas : "profesional_id"
    servicios ||--o{ citas : "servicio_id"
    clientes ||--o{ citas : "cliente_id"
    citas ||--o{ historial_citas : "cita_id"

    planes {
        bigint id PK
        string slug UK
        decimal precio_mensual
        int max_usuarios
        int max_profesionales
        int max_servicios
        int max_citas_mes
    }
    organizaciones {
        bigint id PK
        bigint plan_id FK
        string slug UK
        string tipo
        string documento
        string estado_aprobacion
        bigint aprobada_por FK
    }
    usuarios {
        bigint id PK
        bigint organizacion_id FK
        string email UK
        string rol
    }
    profesionales {
        bigint id PK
        bigint organizacion_id FK
        bigint user_id FK
        string especialidad
    }
    clientes {
        bigint id PK
        bigint organizacion_id FK
        bigint user_id FK
        string email
    }
    servicios {
        bigint id PK
        bigint organizacion_id FK
        int duracion_minutos
        decimal precio
        enum modalidad
    }
    profesional_servicio {
        bigint id PK
        bigint profesional_id FK
        bigint servicio_id FK
    }
    disponibilidades {
        bigint id PK
        bigint profesional_id FK
        tinyint dia_semana
        time hora_inicio
        time hora_fin
    }
    bloqueos_disponibilidad {
        bigint id PK
        bigint profesional_id FK
        date fecha
        bool todo_el_dia
    }
    citas {
        bigint id PK
        string codigo_reserva UK
        bigint servicio_id FK
        bigint profesional_id FK
        bigint cliente_id FK
        date fecha
        time hora_inicio
        enum estado
    }
    historial_citas {
        bigint id PK
        bigint cita_id FK
        bigint user_id FK
        string accion
    }
    registro_actividad {
        bigint id PK
        bigint organizacion_id FK
        bigint user_id FK
        string accion
        string entidad
    }
```

## 3. Modelo multi-tenant (aislamiento por organización)

Fincconect es un SaaS: varias consultoras comparten la misma base de datos. El aislamiento es **por fila**:

- Casi todas las tablas de negocio tienen la columna `organizacion_id`.
- El trait `app/Traits/BelongsToTenant.php` agrega un **filtro global** (scope `tenant`) a los modelos `Professional`, `Client`, `Service`, `Availability`, `AvailabilityBlock`, `Appointment`, `AppointmentHistory` y `ActivityLog`:
  - usuario `admin` o `professional`: solo ve filas de su `organizacion_id` (si no tiene organización, no ve nada);
  - `superadmin`: ve todo;
  - `client`: sin filtro de organización (sus controladores filtran por sus propias citas);
  - portal público `/reservar/{slug}`: el middleware `ScopeTenantFromSlug` fija la organización del slug.
- Al **crear** un registro sin `organizacion_id`, el trait lo completa con la organización del usuario o la del portal.

En SQL, cada consulta de un administrador equivale a agregar `WHERE organizacion_id = <su organización>`.

## 4. Tablas de negocio

Convenciones: `id` es `BIGINT UNSIGNED AUTO_INCREMENT` (clave primaria); `created_at` / `updated_at` son `TIMESTAMP NULL` mantenidos por Laravel; **FK** = clave foránea.

### 4.1 `planes`: planes de suscripción del SaaS

| Columna | Tipo | Nulo | Por defecto | Descripción |
|---|---|---|---|---|
| id | bigint | no | | PK |
| nombre | varchar(255) | no | | Nombre visible (Básico, Profesional…) |
| slug | varchar(255) | no | | Identificador único. **UNIQUE** |
| descripcion | text | sí | | |
| precio_mensual | decimal(10,2) | no | 0 | Precio en USD por mes |
| max_usuarios | int | no | 5 | Límite de usuarios por organización |
| max_profesionales | int | no | 3 | Límite de consultores |
| max_servicios | int | no | 10 | Límite de servicios |
| max_citas_mes | int | no | 100 | Límite de citas creadas por mes |
| caracteristicas | json | sí | | Lista de características para mostrar |
| is_active | boolean | no | true | Si se puede elegir al registrarse |

Los límites los aplica `app/Services/PlanLimitService.php`.

### 4.2 `organizaciones`: consultoras (tenants) y consultores independientes

| Columna | Tipo | Nulo | Por defecto | Descripción |
|---|---|---|---|---|
| id | bigint | no | | PK |
| plan_id | bigint | sí | | FK → `planes.id`, **ON DELETE SET NULL** |
| nombre | varchar(255) | no | | Nombre comercial (o del consultor independiente) |
| tipo | varchar(20) | no | `empresa` | `empresa` o `independiente` |
| documento | varchar(30) | sí | | NIT o cédula (único por validación al registrarse) |
| slug | varchar(255) | no | | Usado en la URL `/reservar/{slug}`. **UNIQUE** |
| email | varchar(255) | sí | | |
| telefono | varchar(255) | sí | | |
| direccion | varchar(255) | sí | | |
| ciudad | varchar(120) | sí | | |
| sector | varchar(120) | sí | | Sector de la empresa o especialidad del independiente |
| tamano_equipo | smallint unsigned | sí | | Número de consultores declarado |
| descripcion | text | sí | | Se muestra en el portal y en el directorio |
| logo | varchar(255) | sí | | |
| color_primario | varchar(255) | no | `#2563EB` | Color del portal de reservas |
| is_active | boolean | no | true | Desactivar oculta la organización |
| estado_aprobacion | varchar(20) | no | `aprobada` | `pendiente`, `aprobada` o `rechazada`. **INDEX** |
| motivo_rechazo | text | sí | | Obligatorio al rechazar |
| aprobada_at | timestamp | sí | | Fecha de la última revisión |
| aprobada_por | bigint | sí | | FK → `usuarios.id` (superadmin que revisó), **ON DELETE SET NULL** |
| configuracion | json | sí | | Reservado para ajustes por organización |

**Regla de publicación:** solo las organizaciones con `estado_aprobacion = 'aprobada'` aparecen en el directorio y aceptan reservas (scope `Organization::aprobadas()`). Las que se crean por el registro público nacen `pendiente`; las existentes antes de esa función quedaron `aprobada`.

### 4.3 `usuarios`: cuentas de acceso

| Columna | Tipo | Nulo | Por defecto | Descripción |
|---|---|---|---|---|
| id | bigint | no | | PK |
| organizacion_id | bigint | sí | | FK → `organizaciones.id`, **ON DELETE SET NULL**. Nulo para superadmin y clientes |
| nombre | varchar(255) | no | | |
| email | varchar(255) | no | | **UNIQUE** |
| rol | varchar(255) | no | `user` | `superadmin`, `admin`, `professional`, `client` (`user` se trata como cliente) |
| telefono | varchar(255) | sí | | |
| fecha_nacimiento | date | sí | | |
| email_verified_at | timestamp | sí | | Requerido para entrar a los paneles |
| password | varchar(255) | no | | Hash bcrypt |
| is_active | boolean | no | true | |
| remember_token | varchar(100) | sí | | |

### 4.4 `profesionales`: consultores que atienden citas

| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| id | bigint | no | PK |
| organizacion_id | bigint | no | FK → `organizaciones.id`, **ON DELETE CASCADE** |
| user_id | bigint | sí | FK → `usuarios.id`, **ON DELETE SET NULL**. Si tiene cuenta de acceso |
| nombre, email | varchar(255) | no | |
| telefono | varchar(255) | sí | |
| especialidad | varchar(255) | no | |
| titulo_profesional | varchar(255) | sí | |
| biografia | text | sí | Visible para los clientes |
| avatar | varchar(255) | sí | |
| is_active | boolean | no | Inactivo = no aparece en el portal |

Un consultor **independiente** es una organización de una sola persona: su usuario tiene rol `admin` y además existe una fila en `profesionales` con su `user_id`.

### 4.5 `clientes`: personas que reservan

| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| id | bigint | no | PK |
| organizacion_id | bigint | no | FK → `organizaciones.id`, **ON DELETE CASCADE** |
| user_id | bigint | sí | FK → `usuarios.id`, **ON DELETE SET NULL**. Solo si el cliente tiene cuenta |
| nombre, email | varchar(255) | no | |
| telefono | varchar(255) | sí | |
| documento_identidad | varchar(255) | sí | |
| notas | text | sí | |

Un cliente se crea por organización: la misma persona que reserva en dos consultoras tiene dos filas. El portal público crea el cliente por su correo si no existe.

### 4.6 `servicios`: catálogo de cada organización

| Columna | Tipo | Nulo | Por defecto | Descripción |
|---|---|---|---|---|
| id | bigint | no | | PK |
| organizacion_id | bigint | no | | FK → `organizaciones.id`, **ON DELETE CASCADE** |
| nombre | varchar(255) | no | | |
| descripcion | text | sí | | |
| duracion_minutos | int | no | 60 | Define la longitud de cada turno |
| precio | decimal(10,2) | no | 0 | |
| modalidad | enum(`presencial`,`virtual`,`hibrida`) | no | `virtual` | |
| color | varchar(255) | no | `#3B82F6` | |
| is_active | boolean | no | true | |

### 4.7 `profesional_servicio`: qué consultor presta qué servicio (N:M)

| Columna | Tipo | Descripción |
|---|---|---|
| id | bigint | PK |
| profesional_id | bigint | FK → `profesionales.id`, **ON DELETE CASCADE** |
| servicio_id | bigint | FK → `servicios.id`, **ON DELETE CASCADE** |

Restricción **UNIQUE (profesional_id, servicio_id)**.

### 4.8 `disponibilidades`: horario semanal recurrente

| Columna | Tipo | Nulo | Por defecto | Descripción |
|---|---|---|---|---|
| id | bigint | no | | PK |
| organizacion_id | bigint | no | | FK, **ON DELETE CASCADE** |
| profesional_id | bigint | no | | FK → `profesionales.id`, **ON DELETE CASCADE** |
| dia_semana | tinyint | no | | 0 = domingo … 6 = sábado |
| hora_inicio, hora_fin | time | no | | Franja de atención |
| intervalo_minutos | int | no | 60 | Paso entre turnos |
| is_active | boolean | no | true | |

El calendario evita franjas solapadas del mismo consultor y día (`AvailabilityCalendarController::assertNoOverlap`).

### 4.9 `bloqueos_disponibilidad`: excepciones por fecha (vacaciones, imprevistos)

| Columna | Tipo | Nulo | Por defecto | Descripción |
|---|---|---|---|---|
| id | bigint | no | | PK |
| organizacion_id, profesional_id | bigint | no | | FK, **ON DELETE CASCADE** |
| fecha | date | no | | |
| hora_inicio, hora_fin | time | sí | | Solo si es un bloqueo parcial |
| todo_el_dia | boolean | no | true | |
| motivo | varchar(255) | sí | | |

### 4.10 `citas`: reservas

| Columna | Tipo | Nulo | Por defecto | Descripción |
|---|---|---|---|---|
| id | bigint | no | | PK |
| codigo_reserva | varchar(255) | no | | Formato `CONS-XXXXXX`. **UNIQUE** |
| organizacion_id | bigint | no | | FK, **ON DELETE CASCADE** |
| servicio_id | bigint | no | | FK → `servicios.id`, **ON DELETE CASCADE** |
| profesional_id | bigint | no | | FK → `profesionales.id`, **ON DELETE CASCADE** |
| cliente_id | bigint | no | | FK → `clientes.id`, **ON DELETE CASCADE** |
| fecha | date | no | | |
| hora_inicio, hora_fin | time | no | | `hora_fin` = inicio + duración del servicio |
| estado | enum(`pendiente`,`confirmada`,`reprogramada`,`cancelada`,`realizada`,`no_asistio`) | no | `confirmada` | |
| modalidad | enum(`presencial`,`virtual`) | no | `virtual` | |
| ubicacion_o_enlace | varchar(255) | sí | | Dirección o enlace de videollamada |
| notas_cliente, notas_internas, motivo_cancelacion | text | sí | | |
| recordatorio_enviado_at | timestamp | sí | | Evita reenviar el recordatorio del día anterior |

Índices: **(profesional_id, fecha, estado)** para calcular horarios libres e **(organizacion_id, fecha)** para agendas y reportes.

Estados "activos" (ocupan el horario): `pendiente`, `confirmada`, `reprogramada`.

### 4.11 `historial_citas`: auditoría de cada cita

| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| id | bigint | no | PK |
| organizacion_id | bigint | no | FK, **ON DELETE CASCADE** |
| cita_id | bigint | no | FK → `citas.id`, **ON DELETE CASCADE** |
| user_id | bigint | sí | FK → `usuarios.id`, **ON DELETE SET NULL** (nulo = portal público o sistema) |
| accion | varchar(255) | no | `creada`, `reprogramada`, `cancelada`, `realizada`, `no_asistio`… |
| descripcion | text | no | |
| datos_anteriores, datos_nuevos | json | sí | Foto de la cita antes y después del cambio |

### 4.12 `registro_actividad`: auditoría del equipo y la plataforma

| Columna | Tipo | Nulo | Descripción |
|---|---|---|---|
| id | bigint | no | PK |
| organizacion_id | bigint | sí | FK, **ON DELETE SET NULL** |
| user_id | bigint | sí | FK → `usuarios.id`, **ON DELETE SET NULL** |
| accion | varchar(40) | no | `creado`, `actualizado`, `eliminado`, `aprobado`, `rechazado` |
| entidad | varchar(40) | no | `consultor`, `usuario`, `servicio`, `organizacion` |
| entidad_id | bigint unsigned | sí | Id del registro afectado (sin FK: puede haberse eliminado) |
| descripcion | varchar(255) | no | |
| ip | varchar(45) | sí | IPv4 o IPv6 |

Índice **(organizacion_id, created_at)**. La página **Administración → Actividad** combina esta tabla con `historial_citas`.

## 5. Tablas técnicas de Laravel

| Tabla | Para qué sirve |
|---|---|
| `password_reset_tokens` | Tokens de "olvidé mi contraseña" (PK: email) |
| `sessions` | Sesiones de usuario cuando `SESSION_DRIVER=database` |
| `cache`, `cache_locks` | Caché cuando `CACHE_STORE=database` (incluye el contador de intentos de login) |
| `jobs`, `job_batches`, `failed_jobs` | Cola de trabajos cuando `QUEUE_CONNECTION=database` |
| `migrations` | Control de qué migraciones ya se ejecutaron |

## 6. Cómo se escribe y se consulta la información

| Operación | Dónde | Cómo |
|---|---|---|
| Horarios libres | `BookingService::getAvailableSlots()` | Toma la franja de `disponibilidades` del día, resta `bloqueos_disponibilidad` y las `citas` activas, y parte el resto en turnos de la duración del servicio |
| Crear una reserva | `BookingService::bookAppointment()` | Transacción + `SELECT … FOR UPDATE` sobre el profesional; vuelve a comprobar el horario antes de insertar (evita la doble reserva) y escribe en `historial_citas` |
| Reprogramar, cancelar, cambiar estado | `BookingService` | Transacción + registro en `historial_citas` |
| Límites del plan | `PlanLimitService` | `COUNT` de usuarios, profesionales, servicios y citas del mes de la organización |
| Auditoría de equipo | `ActivityLog::record()` | Inserta en `registro_actividad`; si falla, no interrumpe la acción principal |
| Métricas del superadmin | `PlatformMetrics`, `PlatformHealth` | Solo organizaciones aprobadas |

## 7. Consultas SQL de referencia

Equivalentes en SQL de lo que hace la aplicación (sirven para revisar datos desde la consola de MySQL).

**Horario ocupado de un consultor en un día** (base para calcular turnos libres):

```sql
SELECT hora_inicio, hora_fin, estado
FROM citas
WHERE profesional_id = 1
  AND fecha = '2026-10-05'
  AND estado IN ('pendiente', 'confirmada', 'reprogramada')
ORDER BY hora_inicio;
```

**¿Se cruza un turno nuevo con una cita existente?** (la misma condición que usa `isSlotAvailable`):

```sql
SELECT COUNT(*) AS choques
FROM citas
WHERE profesional_id = 1
  AND fecha = '2026-10-05'
  AND estado IN ('pendiente', 'confirmada', 'reprogramada')
  AND hora_inicio < '10:00:00'   -- fin del turno propuesto
  AND hora_fin    > '09:00:00';  -- inicio del turno propuesto
```

**Agenda del día de una organización** (lo que ve el administrador):

```sql
SELECT c.codigo_reserva, c.hora_inicio, p.nombre AS consultor, cl.nombre AS cliente, s.nombre AS servicio, c.estado
FROM citas c
JOIN profesionales p ON p.id = c.profesional_id
JOIN clientes cl     ON cl.id = c.cliente_id
JOIN servicios s     ON s.id = c.servicio_id
WHERE c.organizacion_id = 1
  AND c.fecha = CURDATE()
ORDER BY c.hora_inicio;
```

**Uso del plan en el mes actual** (límite de citas):

```sql
SELECT o.nombre, pl.max_citas_mes, COUNT(c.id) AS citas_del_mes
FROM organizaciones o
JOIN planes pl ON pl.id = o.plan_id
LEFT JOIN citas c ON c.organizacion_id = o.id
  AND YEAR(c.created_at) = YEAR(CURDATE()) AND MONTH(c.created_at) = MONTH(CURDATE())
GROUP BY o.id, o.nombre, pl.max_citas_mes;
```

**Solicitudes de prestadores pendientes de aprobación:**

```sql
SELECT o.id, o.nombre, o.tipo, o.documento, u.email AS responsable, o.created_at
FROM organizaciones o
LEFT JOIN usuarios u ON u.organizacion_id = o.id AND u.rol = 'admin'
WHERE o.estado_aprobacion = 'pendiente'
ORDER BY o.created_at;
```

**Asistencia por consultor en un mes** (base de la página Desempeño):

```sql
SELECT p.nombre,
       SUM(c.estado = 'realizada')  AS realizadas,
       SUM(c.estado = 'no_asistio') AS no_asistio,
       SUM(c.estado = 'cancelada')  AS canceladas
FROM profesionales p
LEFT JOIN citas c ON c.profesional_id = p.id AND c.fecha BETWEEN '2026-10-01' AND '2026-10-31'
WHERE p.organizacion_id = 1
GROUP BY p.id, p.nombre;
```

## 8. Migraciones

Se ejecutan en orden con `php artisan migrate`:

| Migración | Qué hace |
|---|---|
| `0001_01_01_000000_create_users_table` | `usuarios`, `password_reset_tokens`, `sessions` |
| `0001_01_01_000001_create_cache_table` | `cache`, `cache_locks` |
| `0001_01_01_000002_create_jobs_table` | `jobs`, `job_batches`, `failed_jobs` |
| `2026_08_18_153220_add_role_to_users_table` | Columna `rol` |
| `2026_08_18_155603_add_phone_birthdate_to_users_table` | `telefono`, `fecha_nacimiento` |
| `2026_08_24_000001_create_saas_platform_tables` | Todas las tablas de negocio base y la relación usuario–organización |
| `2026_09_25_000000_verify_existing_users` | Marca como verificados los usuarios que ya existían (solo datos) |
| `2026_09_28_000000_add_reminder_sent_at_to_citas_table` | `citas.recordatorio_enviado_at` |
| `2026_09_29_000000_create_registro_actividad_table` | `registro_actividad` |
| `2026_10_01_000000_add_provider_fields_to_organizaciones_table` | Datos de prestador y estado de aprobación |

Todas tienen método `down()` para revertirse con `php artisan migrate:rollback`.

## 9. Datos de demostración (seeders)

Todos los datos son **ficticios**; los correos usan dominios inventados.

`php artisan db:seed` (`DatabaseSeeder`) crea:

- 3 planes: Básico, Profesional y Empresarial.
- 2 organizaciones aprobadas: **Consultoría Financiera Alpha** (`alpha-finanzas`) y **Nexus Legal & Estrategia** (`nexus-legal`).
- Usuarios de prueba (todos con contraseña `admin123` y correo ya verificado):

| Rol | Correo |
|---|---|
| Superadmin | `superadmin@plataforma.com` |
| Admin de Alpha | `admin@alpha.com` (también `admin@consultorias.com`) |
| Admin de Nexus | `admin@nexus.com` |
| Profesional | `carlos.mendoza@alpha.com`, `valeria.torres@alpha.com` |
| Cliente | `cliente@ejemplo.com` |

- Consultores, servicios, horarios, clientes y citas de ejemplo para Alpha.

> Estas contraseñas son solo para el entorno local de demostración. No usarlas en un servidor público.

`php artisan db:seed --class=DemoOrganizationsSeeder` agrega organizaciones de demostración (`demo-…`) con fechas distribuidas en los últimos meses, para que los gráficos del superadmin tengan historia. No se ejecuta por defecto.

`database/backups/backup_demostracion.sql` es un volcado de MySQL con esos mismos datos de demostración, usado en el procedimiento de respaldo y restauración del Eje 4 (`MANUAL_INSTALACION_DOCKER.md`).

## 10. Limitaciones conocidas

- `organizaciones.documento` es único **por validación** del formulario de registro, pero no tiene índice `UNIQUE` en la base de datos (una organización creada por el superadmin puede no tener documento).
- `clientes` se duplica por organización (diseño intencional del modelo multi-tenant).
- Las pruebas automáticas se ejecutan sobre SQLite; las migraciones se verificaron también en MariaDB 10.4. Falta verificarlas en el MySQL 8 de Docker.
