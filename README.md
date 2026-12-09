<p align="center">
  <img src="public/imagenes/logo.png" alt="Fincconect" width="360">
</p>

<p align="center">
  Plataforma SaaS multi-empresa para la gestión de servicios y el agendamiento de citas de consultorías.<br>
  Proyecto académico · Ingeniería Web · Corporación Unificada Nacional de Educación Superior (CUN) · 2026
</p>

<p align="center">
  <strong>🌐 Acceso en vivo:</strong> <a href="https://consultoria-final.onrender.com">https://consultoria-final.onrender.com</a>
</p>

<p align="center">
  <img alt="Laravel 12" src="https://img.shields.io/badge/Laravel-12-FF2D20?logo=laravel&logoColor=white">
  <img alt="PHP 8.2" src="https://img.shields.io/badge/PHP-8.2%2B-777BB4?logo=php&logoColor=white">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black">
  <img alt="Inertia" src="https://img.shields.io/badge/Inertia.js-2-9553E9">
  <img alt="MySQL 8" src="https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white">
  <img alt="Pruebas" src="https://img.shields.io/badge/pruebas-103%20PHPUnit-2DD4BF">
</p>

![Página de inicio de Fincconect](docs/images/inicio.jpg)

## Contenido

- [Qué es y qué problema resuelve](#qué-es-y-qué-problema-resuelve)
- [Funcionalidades](#funcionalidades)
- [Capturas](#capturas)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Instalación rápida](#instalación-rápida)
- [Cuentas de demostración](#cuentas-de-demostración)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Documentación técnica](#documentación-técnica)
- [Problemas frecuentes](#problemas-frecuentes)
- [Estado del proyecto y pendientes](#estado-del-proyecto-y-pendientes)
- [Autores](#autores)

## Qué es y qué problema resuelve

Muchas consultorías agendan por llamadas, correos y hojas sueltas. Eso produce **reservas duplicadas**, **información perdida** y una **carga administrativa** que frena su crecimiento.

**Fincconect** centraliza ese proceso en una plataforma web bajo el modelo **Software as a Service (SaaS)**:

- Cada consultora (o consultor independiente) tiene su **espacio aislado** y su **portal público de reservas**.
- Los clientes **reservan solos**, viendo únicamente horarios libres validados en tiempo real.
- El equipo gestiona agenda, disponibilidad, servicios, clientes y desempeño desde un panel.
- El dueño de la plataforma (superadmin) **aprueba** a cada prestador antes de publicarlo y administra planes y organizaciones.

**Objetivo general:** desarrollar una plataforma SaaS para la gestión integral y automatizada de servicios y agendamiento de citas, con aislamiento de datos entre organizaciones, autenticación segura y validación con pruebas.

## Funcionalidades

| Rol | Funcionalidades |
|---|---|
| **Cliente** | Portal público de reservas en 4 pasos · código de reserva y correo de confirmación · recordatorio el día anterior · directorio "Explorar consultoras" · historial y cancelación de citas |
| **Profesional** | Agenda diaria y semanal · cierre de citas (realizada / no asistió) · disponibilidad semanal en calendario interactivo y bloqueos por fecha · aviso por correo de cada nueva cita |
| **Administrador** | Tablero del equipo con alertas · consultores, servicios, clientes y usuarios · citas con filtros y calendario por colores · desempeño mensual exportable a CSV · auditoría de actividad |
| **Prestador nuevo** | Registro como consultor independiente o empresa · trabajo en privado mientras la cuenta está pendiente · nueva revisión si es rechazada |
| **Superadmin** | Salud de la plataforma e ingresos estimados · aprobación de prestadores con correo · organizaciones y planes con límites |
| **Transversal** | Aislamiento multi-empresa · cero reservas duplicadas (transacciones con bloqueo) · seguridad (límite de intentos, contraseñas robustas, cabeceras, auditoría) · modo claro/oscuro · diseño responsivo · página 404 propia |

Guía de uso por rol: [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md).

## Capturas

| Portal público de reservas | Tablero del administrador |
|---|---|
| ![Portal de reservas](docs/images/portal-reservas.jpg) | ![Dashboard del administrador](docs/images/dashboard-admin.jpg) |
| **Disponibilidad del consultor** | **Salud de la plataforma (superadmin)** |
| ![Disponibilidad](docs/images/disponibilidad.jpg) | ![Dashboard del superadmin](docs/images/dashboard-superadmin.jpg) |
| **Registro de prestadores** | **Solicitudes por aprobar** |
| ![Registro de prestadores](docs/images/registro-prestador.jpg) | ![Solicitudes](docs/images/solicitudes-superadmin.jpg) |

## Tecnologías

| Capa | Tecnología |
|---|---|
| Backend | PHP 8.2+, **Laravel 12**, Laravel Breeze (autenticación), Ziggy (rutas en JS) |
| Frontend | **React 18**, **Inertia.js 2**, Vite 6, Tailwind CSS 3, FullCalendar 6, SweetAlert2, canvas-confetti |
| Base de datos | **MySQL 8** (Docker: maestro + réplica + ProxySQL), MariaDB 10.4 (XAMPP) o SQLite (desarrollo) |
| Correo | SMTP (confirmaciones, recordatorios, avisos y estado de solicitudes) |
| Pruebas | PHPUnit 11 (103 pruebas de funcionalidad) |
| Infraestructura | Docker Compose |

## Arquitectura

Monolito Laravel con frontend React servido por Inertia (sin API REST separada). Lógica de negocio en `app/Services`, aislamiento multi-empresa por fila con el trait `BelongsToTenant`.

```mermaid
flowchart LR
    U[Navegador · React + Inertia] -->|HTTP| R[Rutas + middleware<br/>auth · rol · tenant · throttle]
    R --> C[Controladores]
    C --> S[Servicios<br/>BookingService · PlanLimitService · …]
    S --> M[Modelos Eloquent<br/>+ BelongsToTenant]
    M --> DB[(MySQL / SQLite)]
    C -->|Inertia::render| U
    C --> MAIL[[SMTP]]
```

Detalle: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · Base de datos y diagrama ER: [`docs/DATABASE.md`](docs/DATABASE.md).

## Instalación rápida

**Requisitos:** PHP 8.2+ (con `pdo_sqlite` o `pdo_mysql`), Composer 2, Node.js 20+ y npm, Git.

```bash
git clone https://github.com/stiven515/Consultoria.git
cd Consultoria
git checkout crespito/develop

composer install
npm ci

cp .env.example .env               # Windows (cmd): copy .env.example .env
php artisan key:generate

touch database/database.sqlite     # Windows PowerShell: New-Item database\database.sqlite -ItemType File
php artisan migrate --seed

npm run build
php artisan serve
```

Abre **http://127.0.0.1:8000**.

Esta ruta usa **SQLite** (no necesita servidor de base de datos). Para usar **MySQL de XAMPP** o **Docker**, variables de entorno, verificación y errores frecuentes, consulta [`docs/INSTALLATION.md`](docs/INSTALLATION.md).

### Comandos útiles

| Comando | Para qué |
|---|---|
| `php artisan serve` | Inicia la aplicación en http://127.0.0.1:8000 |
| `npm run dev` | Frontend con recarga automática (en otra terminal) |
| `npm run build` | Compila el frontend para producción |
| `php artisan test` | Ejecuta las pruebas automatizadas |
| `php artisan schedule:work` | Ejecuta el recordatorio diario de citas |
| `php artisan migrate:fresh --seed` | Reinicia la base de datos con datos de demostración (**borra los datos**) |

## Cuentas de demostración

Contraseña de todas: **`admin123`** (solo entorno local).

| Rol | Correo |
|---|---|
| Superadmin | `superadmin@plataforma.com` |
| Administrador | `admin@alpha.com` |
| Profesional | `carlos.mendoza@alpha.com` |
| Cliente | `cliente@ejemplo.com` |

Portal de prueba: http://127.0.0.1:8000/reservar/alpha-finanzas

## Estructura del proyecto

```text
app/
  Http/Controllers/{Admin,SuperAdmin,Professional,Client,Auth}   controladores por rol
  Services/          lógica de negocio (reservas, límites, métricas)
  Models/            modelos Eloquent
  Traits/BelongsToTenant.php   aislamiento multi-empresa
  Mail/              correos
database/
  migrations/        esquema completo     seeders/   datos de demostración
resources/
  js/Pages/          páginas React por rol     js/Components/   componentes compartidos
  views/emails/      plantillas de correo
routes/              web.php · auth.php · console.php
tests/Feature/       pruebas automatizadas
docs/                documentación técnica
docker-compose.yml   MySQL maestro-réplica + ProxySQL
```

Explicación carpeta por carpeta: [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md).

## Documentación técnica

| Documento | Contenido |
|---|---|
| [`docs/INSTALLATION.md`](docs/INSTALLATION.md) | Instalación desde cero: requisitos, variables de entorno, base de datos, ejecución y errores frecuentes |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Capas, multi-tenancy, roles, flujos y seguridad, con diagramas |
| [`docs/DATABASE.md`](docs/DATABASE.md) | Todas las tablas y columnas, relaciones, índices, diagrama ER, consultas SQL, migraciones y seeders |
| [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md) | Qué hay en cada carpeta y cómo seguir una funcionalidad |
| [`docs/ROUTES.md`](docs/ROUTES.md) | Las 89 rutas por rol y los endpoints JSON |
| [`docs/USER_GUIDE.md`](docs/USER_GUIDE.md) | Uso del sistema por rol |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Despliegue propuesto (AWS / Oracle Cloud) y lista de verificación |
| [`MANUAL_INSTALACION_DOCKER.md`](MANUAL_INSTALACION_DOCKER.md) | Infraestructura Docker: alta disponibilidad, seguridad de la BD, rendimiento y respaldos (Ejes 1 a 4) |
| [`docs/CAMBIOS_DOCKER_CREDENCIALES.md`](docs/CAMBIOS_DOCKER_CREDENCIALES.md) | Credenciales de Docker fuera del repositorio |
| [`ACTUALIZAR_DESPUES_DEL_PULL.md`](ACTUALIZAR_DESPUES_DEL_PULL.md) | Pasos del equipo tras cada `git pull` |

## Problemas frecuentes

| Problema | Solución |
|---|---|
| `Vite manifest not found` | `npm run build` |
| Página en blanco | Borra `public/hot` y ejecuta `npm run build` |
| `No application encryption key` | `php artisan key:generate` |
| `could not find driver` | Activa `pdo_sqlite` o `pdo_mysql` en `php.ini` |
| Me pide verificar el correo | Con `MAIL_MAILER=log`, el enlace está en `storage/logs/laravel.log` |
| `/reservar/{slug}` da 404 | La organización está pendiente: apruébala en Superadmin → Solicitudes |

Lista completa: [`docs/INSTALLATION.md` § 10](docs/INSTALLATION.md#10-solución-de-problemas-frecuentes).

## Estado del proyecto y pendientes

| Estado | Detalle |
|---|---|
| ✅ Implementado | Multi-tenancy, roles, reservas sin duplicidad, disponibilidad, notificaciones de confirmación y recordatorio, auditoría, aprobación de prestadores, directorio de clientes, seguridad |
| 🟡 Parcial | Faltan correos de cancelación y reprogramación · pruebas sin ejecutar aún en el MySQL 8 de Docker |
| ⏳ Pendiente | Notificaciones por SMS · pasarela de pagos · despliegue en la nube · pruebas de aceptación con usuarios |

## Autores

Proyecto de **Ingeniería Web**, Corporación Unificada Nacional de Educación Superior (CUN), 2026.

- Jorge Jaird Pineda Care
- Brandon Estiven Rodríguez Rodríguez
- Brayan Estiven Vidales Montoya
- Carlos Sneider Gil Copete


