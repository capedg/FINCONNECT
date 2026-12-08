# EXPLICACIONES DEL SISTEMA
# Plataforma SaaS de Gestion y Agendamiento de Consultorias Profesionales

---

## QUE ES ESTE SISTEMA?

Este sistema es una plataforma SaaS (Software as a Service) multi-tenant para gestionar y agendar consultorias profesionales. Permite que multiples organizaciones (firmas de consultoria, despachos, etc.) usen la misma plataforma, pero con sus datos completamente separados e independientes entre si.

Fue construido sobre:
- Laravel 12 (framework PHP para el backend)
- React 18 (biblioteca JavaScript para la interfaz)
- Inertia.js (conector que une Laravel y React sin necesidad de API REST separada)
- Tailwind CSS (framework de estilos visuales)
- Vite (compilador de archivos frontend)
- MySQL (base de datos)

---

## ESTRUCTURA GENERAL DEL PROYECTO

Consultoria-main/
  app/                        <- Codigo PHP del backend
    Http/
      Controllers/            <- Controladores (logica de cada pagina)
        SuperAdmin/           <- Controladores del superadmin
        Admin/                <- Controladores del admin de organizacion
        Professional/         <- Controladores del consultor
        Client/               <- Controladores del cliente
        Auth/                 <- Controladores de login/registro
      Middleware/             <- Filtros de acceso por rol
      Requests/               <- Validaciones de formularios
    Models/                   <- Modelos de base de datos
    Services/                 <- Servicios de logica compleja
      BookingService.php      <- Motor de agendamiento
      PlanLimitService.php    <- Control de limites por plan
    Traits/
      BelongsToTenant.php     <- Aislamiento multi-tenant
  database/
    migrations/               <- Scripts de creacion de tablas
    seeders/                  <- Datos de ejemplo iniciales
  resources/
    js/
      Layouts/                <- Plantillas de pagina (AdminLayout)
      Pages/                  <- Paginas React por modulo
        SuperAdmin/           <- Paginas del superadmin
        Admin/                <- Paginas del administrador
        Professional/         <- Paginas del consultor
        Client/               <- Paginas del cliente
        Booking/              <- Paginas de reserva publica
        Auth/                 <- Paginas de login/registro
  routes/
    web.php                   <- Definicion de todas las rutas/URLs
  tests/                      <- Pruebas automatizadas
  EXPLICACIONES.md            <- Este documento

---

## LOS 4 ROLES DEL SISTEMA

### 1. SUPERADMINISTRADOR (superadmin)
Acceso: superadmin@plataforma.com / admin123

Es el dueno de la plataforma. Puede:
- Ver TODAS las organizaciones registradas en la plataforma.
- Crear, editar, activar o desactivar organizaciones.
- Ver y gestionar los planes SaaS (Basico, Profesional, Empresarial) con sus limites.
- Ver metricas globales de toda la plataforma.

Su dashboard muestra estadisticas globales: total de organizaciones, usuarios, profesionales, citas.

Rutas del Superadmin (URL prefix /superadmin):
  /superadmin/organizations        <- Lista de organizaciones
  /superadmin/organizations/create <- Crear nueva organizacion
  /superadmin/plans                <- Gestion de planes SaaS

---

### 2. ADMINISTRADOR DE ORGANIZACION (admin)
Acceso: admin@alpha.com / admin123 (Organizacion Alpha Finanzas)

Gestiona su propia organizacion. Puede:
- Usuarios: Crear, editar, activar/desactivar usuarios de su organizacion.
- Profesionales: Registrar consultores, asignarles servicios, gestionar sus perfiles.
- Servicios: Definir el catalogo de consultorias (nombre, duracion, precio, modalidad).
- Clientes: Directorio de clientes con historial de citas.
- Disponibilidad: Configurar los horarios semanales de cada consultor.
- Bloqueos: Marcar dias bloqueados (vacaciones, eventos).
- Citas: Ver, crear, confirmar, reprogramar y cancelar citas.
- Calendario: Vista visual de las citas en los proximos 14 dias.

Rutas del Admin (URL prefix /admin):
  /admin/users                     <- Gestion de usuarios
  /admin/professionals             <- Gestion de profesionales
  /admin/services                  <- Catalogo de servicios
  /admin/clients                   <- Directorio de clientes
  /admin/availability              <- Configuracion de horarios
  /admin/appointments              <- Gestion de citas
  /admin/appointments/calendar     <- Vista de calendario

---

### 3. CONSULTOR / PROFESIONAL (professional)
Acceso: carlos.mendoza@alpha.com / admin123

Es el profesional que presta las consultorias. Puede:
- Ver su agenda del dia: que sesiones tiene programadas hoy.
- Ver sus proximas citas.
- Marcar citas como realizadas cuando la sesion concluye.
- Consultar su horario y disponibilidad configurado por el administrador.

Rutas del Consultor:
  /professional/agenda             <- Mi agenda del dia
  /professional/availability       <- Mi horario configurado

---

### 4. CLIENTE (client)
Acceso: cliente@ejemplo.com / admin123

Es quien reserva consultorias. Puede:
- Ver sus proximas citas agendadas con codigo de reserva.
- Ver el enlace o lugar de la reunion.
- Consultar el historial de consultorias pasadas.
- Cancelar una cita con un motivo.

Rutas del Cliente:
  /client/appointments             <- Mis citas y historial

---

## COMO FUNCIONA EL MULTI-TENANCY

Un tenant es una organizacion. Cada organizacion tiene sus propios datos. Un administrador de la Organizacion A NUNCA puede ver ni modificar los datos de la Organizacion B.

El archivo app/Traits/BelongsToTenant.php implementa esto:
- Agrega automaticamente un filtro WHERE organizacion_id = [ID del usuario] en todas las consultas.
- El superadmin es el unico que ve todos los datos (el filtro no aplica para el).

Esto protege los datos incluso si alguien intenta acceder directamente a las URLs.

---

## LA PAGINA PUBLICA DE RESERVAS

URL: /reservar/{slug-de-la-organizacion}
Ejemplos:
  /reservar/alpha-finanzas
  /reservar/nexus-legal

Esta pagina es accesible sin iniciar sesion. El flujo tiene 4 pasos:

PASO 1: Seleccionar servicio (nombre, descripcion, duracion, precio)
PASO 2: Seleccionar consultor (filtrado por servicio, muestra perfil)
PASO 3: Seleccionar fecha y horario (calculo en tiempo real de turnos libres)
PASO 4: Ingresar datos de contacto y confirmar

Al confirmar, el sistema:
1. Valida que el horario siga disponible (con bloqueo atomico en base de datos).
2. Crea o encuentra al cliente.
3. Genera la cita con un codigo unico de reserva (ej: CONS-ALPHA1).
4. Redirige a pagina de confirmacion con todos los detalles.

---

## EL MOTOR DE AGENDAMIENTO (BookingService)

El archivo mas importante del backend es app/Services/BookingService.php.

Como calcula los horarios disponibles:
1. Busca la disponibilidad semanal del profesional (ej: Lunes de 8:00 a 17:00, cada 60 min).
2. Genera todos los turnos posibles para ese dia (ej: 8:00, 9:00, 10:00...).
3. Descarta los turnos que ya estan reservados por otras citas activas.
4. Descarta los turnos que caen en dias bloqueados.
5. Devuelve solo los turnos libres.

Como previene la doble reserva concurrente:
Usa transacciones de base de datos con bloqueo de registros (lockForUpdate):
1. Bloquea el registro del profesional para que nadie mas lo modifique.
2. Vuelve a calcular disponibilidad dentro del bloqueo.
3. Verifica si el horario aun esta libre.
4. Crea la cita solo si paso la verificacion.

Si dos usuarios intentan reservar exactamente al mismo tiempo, uno espera y el otro
recibe el error "horario no disponible". Solo una reserva puede tener exito.

---

## LAS TABLAS DE LA BASE DE DATOS

| Tabla                    | Que almacena                                            |
|--------------------------|--------------------------------------------------------|
| planes                   | Los planes SaaS con sus limites                        |
| organizaciones           | Las empresas/firmas que usan la plataforma             |
| usuarios                 | Todos los usuarios del sistema                         |
| profesionales            | Perfiles de consultores                                |
| clientes                 | Directorio de clientes de cada organizacion            |
| servicios                | Catalogo de tipos de consultoria                       |
| profesional_servicio     | Que servicios puede impartir cada profesional          |
| disponibilidades         | Horarios semanales de cada profesional                 |
| bloqueos_disponibilidad  | Dias u horas bloqueadas por vacaciones                 |
| citas                    | Las reservas creadas                                   |
| historial_citas          | Auditoria de cambios en cada cita                      |

---

## CONTROL DE PLANES Y LIMITES

El archivo app/Services/PlanLimitService.php verifica que una organizacion
no supere los limites de su plan antes de crear nuevos registros.

| Plan          | Max. Usuarios | Max. Profesionales | Max. Servicios | Max. Citas/Mes |
|---------------|:-------------:|:------------------:|:--------------:|:--------------:|
| Basico        |       5       |         2          |       5        |       50       |
| Profesional   |      20       |        10          |      20        |      300       |
| Empresarial   |  Ilimitado    |    Ilimitado       |   Ilimitado    |   Ilimitado    |

---

## COMO EJECUTAR EL PROYECTO

Requisitos previos:
- PHP 8.2
- Composer
- Node.js 18+
- MySQL

Pasos de instalacion:

1. Instalar dependencias PHP:
   composer install

2. Instalar dependencias JavaScript:
   npm install

3. Copiar el archivo de configuracion:
   copy .env.example .env

4. Editar .env con tus datos de base de datos:
   DB_DATABASE=consultoria
   DB_USERNAME=root
   DB_PASSWORD=tupassword

5. Generar clave de la aplicacion:
   php artisan key:generate

6. Crear las tablas e insertar datos de ejemplo:
   php artisan migrate:fresh --seed

7. Compilar los archivos JavaScript/CSS:
   npm run build

8. Iniciar el servidor:
   php artisan serve

Abrir en el navegador:
  Plataforma:      http://127.0.0.1:8000
  Reservas Alpha:  http://127.0.0.1:8000/reservar/alpha-finanzas
  Reservas Nexus:  http://127.0.0.1:8000/reservar/nexus-legal

---

## CREDENCIALES DE ACCESO PARA PRUEBAS

Contrasena de todos los usuarios: admin123

| Rol                | Email                         | Descripcion                             |
|--------------------|-------------------------------|-----------------------------------------|
| Superadmin         | superadmin@plataforma.com     | Control total de la plataforma          |
| Admin (Alpha)      | admin@alpha.com               | Administra Consultoria Financiera Alpha |
| Admin (Nexus)      | admin@nexus.com               | Administra Nexus Legal SAS              |
| Admin (Base)       | admin@consultorias.com        | Admin original del sistema base         |
| Consultor 1        | carlos.mendoza@alpha.com      | Finanzas Corporativas en Alpha          |
| Consultor 2        | valeria.torres@alpha.com      | Gestion de Riesgos en Alpha             |
| Cliente            | cliente@ejemplo.com           | Cliente con citas de ejemplo            |

---

## FLUJO COMPLETO DE UNA CITA

Cliente accede a /reservar/alpha-finanzas
  Selecciona servicio "Diagnostico Financiero" (60 min, $180)
  Selecciona al consultor "Dr. Carlos Mendoza"
  Elige la fecha: Lunes proximo
  Sistema calcula turnos libres -> muestra 09:00, 10:00, 11:00...
  Cliente selecciona 10:00
  Ingresa su nombre, email y telefono
  Confirma la reserva -> Sistema aplica bloqueo atomico
  Se crea la cita con codigo "CONS-ALPHA5"
  Pagina de confirmacion con todos los detalles
  El Admin ve la cita en /admin/appointments y en el calendario
  El Consultor ve la cita en su agenda /professional/agenda
  El dia de la consulta, el consultor la marca como "Realizada"
  La cita queda en el historial del cliente

---

## PRUEBAS AUTOMATIZADAS

El sistema incluye pruebas que verifican su correcto funcionamiento.
Para ejecutarlas:
  php artisan test

La prueba mas importante (BookingEngineTest) verifica que:
1. Una primera reserva se crea exitosamente.
2. Una segunda reserva con el mismo profesional + misma fecha + misma hora
   lanza una excepcion y NO se crea.

---

Documento creado para el proyecto Consultoria-main
Sistema desarrollado con Laravel 12 + React 18 + Inertia.js + Tailwind CSS
