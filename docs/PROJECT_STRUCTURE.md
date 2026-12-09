# Estructura del proyecto

Árbol real del repositorio (sin `vendor/`, `node_modules/` ni archivos generados), con la responsabilidad de cada parte.

```text
Consultoria/
├── app/                                ← Backend (PHP · Laravel 12)
│   ├── Console/Commands/
│   │   └── SendAppointmentReminders.php   comando citas:recordatorios (correo del día anterior)
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Admin/                  panel del administrador de una consultora
│   │   │   │   ├── AccountReviewController.php    cuenta rechazada → pedir nueva revisión
│   │   │   │   ├── ActivityController.php         auditoría (historial de citas + actividad del equipo)
│   │   │   │   ├── AppointmentController.php      citas: listar, crear, reprogramar, cancelar, estado, calendario
│   │   │   │   ├── AvailabilityController.php     elegir consultor para editar su horario
│   │   │   │   ├── ClientController.php           clientes de la organización
│   │   │   │   ├── PerformanceController.php      desempeño mensual y exportación CSV
│   │   │   │   ├── ProfessionalController.php     consultores (CRUD, ficha, cuenta de acceso)
│   │   │   │   ├── ServiceController.php          catálogo de servicios
│   │   │   │   └── UserController.php             usuarios de la organización
│   │   │   ├── SuperAdmin/
│   │   │   │   ├── OrganizationController.php     organizaciones (CRUD)
│   │   │   │   ├── PlanController.php             planes de suscripción
│   │   │   │   └── ProviderRequestController.php  solicitudes de prestadores: aprobar / rechazar
│   │   │   ├── Professional/ProfessionalAgendaController.php  agenda y cierre de citas del consultor
│   │   │   ├── Client/
│   │   │   │   ├── ClientAppointmentController.php  "Mis reservas" y cancelación
│   │   │   │   └── ExploreController.php            directorio "Explorar consultoras"
│   │   │   ├── Auth/                   Laravel Breeze + ProviderRegistrationController (registro de prestadores)
│   │   │   ├── AvailabilityCalendarController.php  API JSON del calendario de disponibilidad
│   │   │   ├── PublicBookingController.php         portal público /reservar/{slug}
│   │   │   └── ProfileController.php               perfil del usuario
│   │   ├── Middleware/
│   │   │   ├── HandleInertiaRequests.php    datos compartidos con React (usuario, organización, flash)
│   │   │   ├── RoleMiddleware.php           role:a,b — permisos por rol
│   │   │   ├── ScopeTenantFromSlug.php      fija la organización del portal público (solo aprobadas)
│   │   │   ├── SecurityHeaders.php          cabeceras HTTP de seguridad
│   │   │   ├── PreventAuthenticatedPageCaching.php  evita ver páginas privadas con "atrás" tras cerrar sesión
│   │   │   └── AdminMiddleware.php          registrado como alias 'admin', hoy no lo usa ninguna ruta
│   │   └── Requests/                   validación del login y del perfil
│   ├── Mail/                           correos: AppointmentConfirmed, AppointmentReminder,
│   │                                   NewAppointmentForProfessional, ProviderStatusMail
│   ├── Models/                         Eloquent: Organization, Plan, User, Professional, Client, Service,
│   │                                   Availability, AvailabilityBlock, Appointment, AppointmentHistory, ActivityLog
│   ├── Providers/AppServiceProvider.php    política de contraseñas, correos de verificación y recuperación
│   ├── Services/                       ← LÓGICA DE NEGOCIO
│   │   ├── BookingService.php             horarios libres y reservas transaccionales
│   │   ├── PlanLimitService.php           límites del plan
│   │   ├── OrganizationDashboard.php      indicadores del administrador
│   │   ├── PlatformHealth.php             salud de la plataforma (superadmin)
│   │   └── PlatformMetrics.php            ingresos y organizaciones por mes (superadmin)
│   ├── Support/
│   │   ├── Tenant.php                     organización "forzada" durante una petición
│   │   └── EmailAssets.php                URLs absolutas de imágenes para los correos
│   └── Traits/BelongsToTenant.php      ← AISLAMIENTO MULTI-EMPRESA
├── bootstrap/app.php                   registro de middleware y rutas
├── config/                             configuración de Laravel (+ email_assets.php propio)
├── database/
│   ├── migrations/                     10 migraciones: el esquema completo (ver docs/DATABASE.md)
│   ├── seeders/                        DatabaseSeeder (datos de demostración) y DemoOrganizationsSeeder
│   ├── factories/UserFactory.php       usuarios falsos para las pruebas
│   └── backups/backup_demostracion.sql volcado de demostración para el Eje 4 (respaldo y restauración)
├── docker/proxysql/proxysql.cnf.example  plantilla de ProxySQL sin contraseñas
├── docker-compose.yml                  MySQL maestro + réplica + ProxySQL (credenciales desde .env)
├── docs/                               documentación técnica (este directorio)
├── lang/{en,es}/                       traducciones de validación y autenticación
├── public/                             raíz web: index.php, imágenes (public/imagenes), build de Vite
├── resources/
│   ├── css/app.css                     Tailwind
│   ├── js/                             ← FRONTEND (React 18 + Inertia)
│   │   ├── app.jsx                        arranque de Inertia y barra de progreso
│   │   ├── Layouts/
│   │   │   ├── AdminLayout.jsx            panel lateral por rol, tema claro/oscuro, avisos
│   │   │   └── AuthenticatedLayout.jsx, GuestLayout.jsx  (Breeze)
│   │   ├── Components/
│   │   │   ├── Admin/DashboardKit.jsx     kit visual compartido (paneles, métricas, pills, CSS del panel)
│   │   │   ├── Admin/PlatformCharts.jsx   gráficos del superadmin
│   │   │   ├── Availability/AvailabilityCalendar.jsx  calendario FullCalendar de disponibilidad
│   │   │   └── …                          botones, inputs, modales y efectos de la portada
│   │   └── Pages/                      una carpeta por área; el nombre coincide con Inertia::render()
│   │       ├── Welcome.jsx                página de inicio pública
│   │       ├── Dashboard.jsx              tablero (superadmin o admin según el rol)
│   │       ├── Auth/                      login, registro de clientes y ProviderRegister (prestadores)
│   │       ├── Booking/                   PublicBooking (portal) y Success
│   │       ├── Admin/                     Activity, Appointments, Availability, Clients, Performance,
│   │       │                              Professionals, Services, Users
│   │       ├── SuperAdmin/                Organizations, Plans, Requests
│   │       ├── Professional/              Agenda, MyAvailability
│   │       ├── Client/                    Explore, MyAppointments
│   │       └── Profile/                   perfil y contraseña
│   └── views/
│       ├── app.blade.php                  plantilla HTML base de Inertia
│       ├── emails/ + components/email/    plantillas de correo
│       └── errors/404.blade.php           página 404 personalizada
├── routes/
│   ├── web.php                         rutas de la aplicación agrupadas por rol
│   ├── auth.php                        login, registro, verificación, contraseña y registro de prestadores
│   └── console.php                     programación de citas:recordatorios (08:00)
├── tests/Feature/                      103 pruebas PHPUnit (ver docs/INSTALLATION.md § Pruebas)
├── .env.example                        variables de entorno de ejemplo (sin secretos)
├── composer.json / package.json        dependencias PHP / JavaScript
├── vite.config.js, tailwind.config.js, postcss.config.js
├── phpunit.xml                         pruebas sobre SQLite en memoria, correo en modo "array"
├── MANUAL_INSTALACION_DOCKER.md        infraestructura Docker y Ejes 1 a 4 (equipo de infraestructura)
├── ACTUALIZAR_DESPUES_DEL_PULL.md      pasos para el equipo después de cada git pull
└── README.md
```

## Cómo seguir una funcionalidad de punta a punta

Ejemplo: **aprobar un prestador**.

1. **Ruta:** `routes/web.php` → `POST /superadmin/solicitudes/{organization}/aprobar` (grupo `role:superadmin`).
2. **Controlador:** `app/Http/Controllers/SuperAdmin/ProviderRequestController::approve()`.
3. **Modelo:** `Organization` (cambia `estado_aprobacion`, `aprobada_at`, `aprobada_por`).
4. **Efectos:** `ActivityLog::record()` (auditoría) y `ProviderStatusMail` (correo).
5. **Vista:** `resources/js/Pages/SuperAdmin/Requests/Index.jsx`.
6. **Prueba:** `tests/Feature/ProviderApprovalTest.php`.

La convención se repite en todo el proyecto: el nombre de la página en `Inertia::render('Carpeta/Pagina')` es la ruta del archivo en `resources/js/Pages/Carpeta/Pagina.jsx`.

## Documentación anterior

`docs/legacy/` conserva documentos de etapas previas (`ESTRUCTURA.md`, `EXPLICACIONES.md`, guía de dependencias del frontend y `PRODUCT.md`). Pueden no reflejar el estado actual; la referencia vigente es este directorio `docs/`. Los manuales en Word y PDF entregados antes están en `docs/manuales/`.
