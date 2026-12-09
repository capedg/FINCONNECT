# Arquitectura

## 1. Visión general

Fincconect es un **monolito Laravel** con frontend **React** servido mediante **Inertia.js**. No hay una API REST separada: el navegador pide una URL, Laravel ejecuta el controlador y responde con el nombre de una página React y sus datos (props). Inertia monta esa página sin recargar todo el sitio.

```mermaid
flowchart LR
    subgraph Navegador
        R[React 18 + Inertia<br/>resources/js/Pages]
    end
    subgraph Laravel_12[Laravel 12 · PHP 8.2]
        RT[routes/web.php<br/>routes/auth.php]
        MW[Middleware<br/>auth · verified · role · tenant · throttle]
        C[Controladores<br/>app/Http/Controllers]
        S[Servicios<br/>app/Services]
        M[Modelos Eloquent<br/>app/Models + BelongsToTenant]
        ML[Correos<br/>app/Mail + resources/views/emails]
        CMD[Tarea programada<br/>citas:recordatorios]
    end
    DB[(MySQL 8 / MariaDB / SQLite)]
    SMTP[[Servidor SMTP]]

    R -- "petición HTTP (Inertia / JSON)" --> RT --> MW --> C
    C --> S --> M --> DB
    C --> M
    C -- "Inertia::render(página, props)" --> R
    C --> ML --> SMTP
    CMD --> M
    CMD --> ML
```

## 2. Capas y responsabilidades

| Capa | Dónde | Responsabilidad |
|---|---|---|
| Rutas | `routes/web.php`, `routes/auth.php`, `routes/console.php` | URLs, middleware por grupo y tarea programada diaria |
| Middleware | `app/Http/Middleware`, `bootstrap/app.php` | Sesión, verificación de correo, rol, organización del portal, límites de intentos, cabeceras de seguridad y datos compartidos con React (`HandleInertiaRequests`) |
| Controladores | `app/Http/Controllers/{Admin,SuperAdmin,Professional,Client,Auth}` | Validan la entrada, llaman a servicios o modelos y devuelven una página Inertia, una redirección o JSON |
| Servicios (lógica de negocio) | `app/Services` | Motor de reservas, límites de plan, métricas y salud de la plataforma, tablero del administrador |
| Modelos | `app/Models` | Tablas, relaciones y scopes; el trait `BelongsToTenant` aplica el aislamiento multi-empresa |
| Correo | `app/Mail`, `resources/views/emails`, `resources/views/components/email` | Confirmación de cita, recordatorio, aviso al consultor y estado de la solicitud del prestador |
| Frontend | `resources/js` | Páginas por rol, layout del panel, componentes compartidos y calendario |

## 3. Dónde está la lógica de negocio

| Servicio | Qué decide |
|---|---|
| `BookingService` | Horarios libres de un consultor; creación, reprogramación y cancelación de citas **dentro de transacciones** con bloqueo del profesional (`lockForUpdate`) para evitar la doble reserva; historial de cada cambio |
| `PlanLimitService` | Si una organización puede agregar usuarios, consultores o servicios, o recibir más citas este mes, según su plan |
| `OrganizationDashboard` | Indicadores del administrador: ocupación, asistencia, citas sin cerrar, consultores sin horario y desempeño mensual |
| `PlatformHealth` | Uso de cada organización aprobada frente a su plan y alertas para el superadmin (incluye solicitudes pendientes) |
| `PlatformMetrics` | Ingresos estimados y organizaciones por mes, solo de cuentas aprobadas |

## 4. Multi-tenancy

```mermaid
flowchart TD
    Q[Consulta Eloquent<br/>p.ej. Appointment::all] --> T{¿Quién consulta?}
    T -- "Portal /reservar/slug" --> F1[WHERE organizacion_id = organización del slug]
    T -- "admin / professional" --> F2[WHERE organizacion_id = su organización]
    T -- "sin organización" --> F3[WHERE 1 = 0 · no ve nada]
    T -- "superadmin, cliente, consola" --> F4[sin filtro]
```

- `app/Traits/BelongsToTenant.php` agrega el filtro global `tenant` y completa `organizacion_id` al crear.
- `app/Support/Tenant.php` permite fijar la organización durante una petición (lo usa `ScopeTenantFromSlug`).
- `TenantIsolationTest` verifica que un administrador no puede leer ni modificar datos de otra organización.

## 5. Roles

| Rol | Panel de inicio | Qué gestiona |
|---|---|---|
| `superadmin` | `/dashboard` (salud de la plataforma) | Organizaciones, planes, solicitudes de prestadores y usuarios de todas las organizaciones |
| `admin` | `/dashboard` (tablero del equipo) | Consultores, servicios, clientes, citas, calendario, desempeño, usuarios y actividad de **su** organización. Si es consultor independiente, también su agenda y su disponibilidad |
| `professional` | `/profesional/agenda` | Su agenda, el cierre de sus citas y su disponibilidad |
| `client` / `user` | `/cliente/explorar` o `/cliente/mis-citas` | Buscar consultoras, reservar y ver o cancelar sus citas |

`RoleMiddleware` protege cada grupo de rutas.

## 6. Flujos principales

### 6.1 Reserva pública

```mermaid
sequenceDiagram
    actor Cliente
    participant P as PublicBooking.jsx
    participant C as PublicBookingController
    participant B as BookingService
    participant DB as Base de datos
    participant M as Correo SMTP

    Cliente->>P: abre /reservar/{slug}
    P->>C: GET /reservar/{slug}/slots?profesional_id&servicio_id&fecha
    C->>B: getAvailableSlots()
    B->>DB: disponibilidades − bloqueos − citas activas
    B-->>P: ["09:00","10:00",…]
    Cliente->>P: elige hora y envía sus datos
    P->>C: POST /reservar/{slug}/confirmar
    C->>B: bookAppointment()
    B->>DB: BEGIN · SELECT … FOR UPDATE · verifica · INSERT cita + historial · COMMIT
    C->>M: confirmación al cliente + aviso al consultor
    C-->>Cliente: redirige a /reservar/{slug}/exito/{código}
```

### 6.2 Registro y aprobación de prestadores

```mermaid
stateDiagram-v2
    [*] --> pendiente: se registra en /registro-prestador
    pendiente --> aprobada: superadmin aprueba
    pendiente --> rechazada: superadmin rechaza (motivo obligatorio)
    rechazada --> pendiente: el prestador corrige y pide una nueva revisión
    aprobada --> [*]
    note right of pendiente
        Puede crear servicios, disponibilidad y citas,
        pero NO aparece en el directorio
        ni acepta reservas públicas
    end note
```

Cada transición envía un correo (`ProviderStatusMail`) y queda en `registro_actividad`.

### 6.3 Recordatorios

`routes/console.php` programa `citas:recordatorios` todos los días a las 08:00 (zona `America/Bogota`). El comando busca las citas activas del día siguiente sin `recordatorio_enviado_at`, envía `AppointmentReminder` y marca la cita. Necesita `php artisan schedule:work` en desarrollo, o un cron con `php artisan schedule:run` en el servidor.

## 7. Comunicación frontend–backend

| Mecanismo | Uso |
|---|---|
| Inertia (`router.get/post`, `useForm`) | Navegación y formularios; los errores de validación llegan como `errors` a la página |
| Props compartidas (`HandleInertiaRequests::share`) | Usuario, organización (estado de aprobación incluido), mensajes flash y contador de solicitudes pendientes |
| Ziggy (`route('nombre')`) | Las rutas con nombre de Laravel están disponibles en JavaScript |
| Axios (JSON) | Calendario de disponibilidad, horarios libres del portal y eventos del calendario del administrador |

## 8. Seguridad

| Control | Implementación |
|---|---|
| Aislamiento entre organizaciones | `BelongsToTenant` + pruebas de aislamiento |
| Autenticación | Laravel Breeze, verificación de correo y recuperación de contraseña |
| Autorización | `RoleMiddleware` por grupo de rutas y comprobación de propiedad en los controladores |
| Contraseñas | `Password::defaults()`: mínimo 8, letras y números; en producción también rechaza contraseñas filtradas |
| Fuerza bruta y abuso | `throttle` en login, registro, registro de prestadores, reserva y consulta de horarios |
| Inyección SQL / XSS | Consultas con parámetros enlazados (Eloquent), validación en el servidor y escape automático de React y Blade |
| Errores | El portal público nunca muestra detalles internos; se registran en `storage/logs` |
| Cabeceras | `SecurityHeaders`: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y HSTS bajo HTTPS |
| Auditoría | `historial_citas` y `registro_actividad` |

## 9. Infraestructura de base de datos (Docker)

```mermaid
flowchart LR
    L[Laravel] -- ":6033" --> PX[ProxySQL]
    PX -- "escrituras · hostgroup 0" --> MA[(MySQL 8 maestro)]
    PX -. "lecturas · hostgroup 1" .-> SL[(MySQL 8 réplica · read-only)]
    MA -- "replicación binlog" --> SL
```

Detalle y procedimientos (replicación, roles, particionamiento y respaldos) en `MANUAL_INSTALACION_DOCKER.md`. Las credenciales se toman del `.env` (`docs/CAMBIOS_DOCKER_CREDENCIALES.md`).
