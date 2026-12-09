# Guía de instalación

Instalación desde cero en un equipo de desarrollo. Hay tres formas de preparar la base de datos; **la opción A (SQLite) es la más rápida** y no necesita instalar un servidor de base de datos.

| Opción | Base de datos | Para quién |
|---|---|---|
| **A** | SQLite (un archivo) | Revisar y probar el proyecto en minutos |
| **B** | MySQL / MariaDB de XAMPP | Quien ya trabaja con XAMPP |
| **C** | MySQL 8 maestro-réplica + ProxySQL en Docker | Infraestructura de los Ejes 1 a 4 (`MANUAL_INSTALACION_DOCKER.md`) |

## 1. Requisitos previos

| Herramienta | Versión | Comprobar con |
|---|---|---|
| Sistema operativo | Windows 10/11, macOS o Linux | — |
| PHP | **8.2 o superior** | `php -v` |
| Extensiones de PHP | `pdo_sqlite` (opción A) o `pdo_mysql` (B y C), `mbstring`, `openssl`, `fileinfo`, `tokenizer`, `xml`, `ctype`, `curl` | `php -m` |
| Composer | 2.x | `composer --version` |
| Node.js | **20 LTS o superior** (Vite 6 requiere Node 18+) | `node -v` |
| npm | 9 o superior (incluido con Node) | `npm -v` |
| Git | cualquiera reciente | `git --version` |
| XAMPP (opción B) | con MariaDB 10.4+ / MySQL 8 | — |
| Docker Desktop (opción C) | con Docker Compose v2 | `docker compose version` |

Versiones con las que se verificó esta guía: PHP 8.2.12, Composer 2.8, Node 24 y npm 11 en Windows 11.

> En Windows con XAMPP, PHP está en `C:\xampp\php`. Agrégalo al `PATH` o usa `C:\xampp\php\php.exe`. Para la opción A, en `C:\xampp\php\php.ini` deben estar activas (sin `;`) las líneas `extension=pdo_sqlite` y `extension=sqlite3`.

## 2. Obtener el código

```bash
git clone https://github.com/stiven515/Consultoria.git
cd Consultoria
git checkout crespito/develop
```

## 3. Instalar dependencias

```bash
composer install
npm ci
```

- `composer install` crea `vendor/` con Laravel y sus paquetes (según `composer.lock`).
- `npm ci` crea `node_modules/` con exactamente las versiones de `package-lock.json` (React, Inertia, Vite, Tailwind, FullCalendar, SweetAlert2…). Si falla, usa `npm install`.

Comprobación: `php artisan --version` debe mostrar `Laravel Framework 12.x`.

## 4. Variables de entorno

```bash
cp .env.example .env          # Windows (cmd): copy .env.example .env
php artisan key:generate
```

`key:generate` escribe `APP_KEY` en el `.env` (cifra sesiones y cookies). El `.env` **no se sube a Git**.

### Variables principales

| Variable | Valor de ejemplo | Para qué sirve |
|---|---|---|
| `APP_NAME` | `Fincconect` | Nombre en títulos y correos |
| `APP_ENV` | `local` | `local` habilita la vista previa de correos en `/dev/correos/{nombre}` |
| `APP_KEY` | (generada) | Clave de cifrado |
| `APP_DEBUG` | `true` | Detalle de errores; **`false` en producción** |
| `APP_URL` | `http://127.0.0.1:8000` | Base de los enlaces en los correos |
| `APP_TIMEZONE` | `America/Bogota` | Zona horaria de citas y recordatorios |
| `APP_LOCALE` | `es` | Idioma de los mensajes de validación |
| `DB_CONNECTION` | `sqlite` / `mysql` | Motor de base de datos |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | ver sección 5 | Conexión MySQL |
| `DB_MASTER_PORT` | `3306` | Solo Docker: puerto del host para el MySQL maestro |
| `SESSION_DRIVER` | `database` (`file` con Docker) | Dónde se guardan las sesiones |
| `QUEUE_CONNECTION`, `CACHE_STORE` | `database` | Cola y caché en tablas |
| `MAIL_MAILER` | `log` | `log` guarda los correos en `storage/logs/laravel.log`; `smtp` los envía |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_SCHEME` | — | Servidor SMTP real (solo si `MAIL_MAILER=smtp`) |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | — | Remitente de los correos |
| `EMAIL_ASSET_BASE_URL` | (opcional) | Dominio público de las imágenes de los correos en producción |

> Para enviar correos reales con Gmail se necesita una **contraseña de aplicación** de Google (no la contraseña de la cuenta). Nunca la subas al repositorio.

## 5. Base de datos

### Opción A: SQLite (recomendada para revisar)

```bash
# Linux / macOS / Git Bash
touch database/database.sqlite
# Windows PowerShell
New-Item database\database.sqlite -ItemType File
```

En el `.env` deja `DB_CONNECTION=sqlite` (ya viene así).

### Opción B: MySQL / MariaDB de XAMPP

1. Abre el panel de XAMPP y pulsa **Start** en MySQL.
2. Crea la base de datos (en phpMyAdmin o en la consola):

   ```sql
   CREATE DATABASE finconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. En el `.env`:

   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=finconnect
   DB_USERNAME=root
   DB_PASSWORD=
   ```

### Opción C: Docker

Sigue `MANUAL_INSTALACION_DOCKER.md`. Antes de levantar los contenedores, define `DB_PASSWORD` en el `.env` y crea `docker/proxysql/proxysql.cnf` desde la plantilla (`docs/CAMBIOS_DOCKER_CREDENCIALES.md`).

### Crear las tablas y cargar los datos de demostración

```bash
php artisan migrate --seed
```

Crea las tablas (`docs/DATABASE.md`) y carga planes, dos consultoras, consultores, servicios, horarios, citas y usuarios de prueba. Para agregar además organizaciones con historial (gráficos del superadmin):

```bash
php artisan db:seed --class=DemoOrganizationsSeeder
```

### Comprobar la conexión

```bash
php artisan migrate:status        # todas las migraciones en "Ran"
php artisan db:show               # motor, base de datos y tablas
```

## 6. Compilar el frontend

```bash
npm run build
```

Genera `public/build/` (no se versiona). Hay que repetirlo cada vez que cambie algo en `resources/js` o `resources/css`, salvo que uses el modo desarrollo (sección 7).

## 7. Ejecutar

### Modo simple (lo necesario para revisar)

```bash
php artisan serve
```

Abre **http://127.0.0.1:8000**.

### Modo desarrollo (recarga automática del frontend)

Dos terminales:

```bash
php artisan serve      # terminal 1: backend
npm run dev            # terminal 2: Vite con recarga en caliente
```

### Servicios adicionales (opcionales)

```bash
php artisan schedule:work    # ejecuta el recordatorio diario de citas (08:00)
php artisan queue:work       # procesa la cola; los correos actuales se envían en el momento y no la necesitan
```

### Detener

`Ctrl + C` en cada terminal. Si usaste `npm run dev`, al detenerlo borra `public/hot` si quedó (ver "Página en blanco" en la sección 9).

## 8. Cuentas de demostración

Contraseña de todas: **`admin123`** (solo para el entorno local).

| Rol | Correo | Qué ver |
|---|---|---|
| Superadmin | `superadmin@plataforma.com` | Salud de la plataforma, solicitudes, organizaciones y planes |
| Administrador | `admin@alpha.com` | Tablero del equipo, consultores, citas, calendario, desempeño y actividad |
| Profesional | `carlos.mendoza@alpha.com` | Agenda y disponibilidad |
| Cliente | `cliente@ejemplo.com` | Explorar consultoras y mis reservas |

Portal público de reservas de prueba: **http://127.0.0.1:8000/reservar/alpha-finanzas**

Registro de un prestador nuevo: **http://127.0.0.1:8000/registro-prestador**. Con `MAIL_MAILER=log`, el enlace de verificación del correo aparece en `storage/logs/laravel.log`.

## 9. Pruebas automatizadas

```bash
php artisan test
```

Ejecuta las 103 pruebas de `tests/` sobre SQLite en memoria (no tocan tu base de datos ni envían correos reales). Una sola prueba o archivo:

```bash
php artisan test --filter=ProviderApprovalTest
```

## 10. Solución de problemas frecuentes

| Síntoma | Causa | Solución |
|---|---|---|
| `Vite manifest not found at public/build/manifest.json` | No se compiló el frontend | `npm run build` (o `npm run dev` en otra terminal) |
| Página en blanco | Quedó el archivo `public/hot` de un `npm run dev` anterior | Borra `public/hot` y ejecuta `npm run build` |
| `No application encryption key has been specified` | Falta `APP_KEY` | `php artisan key:generate` |
| `could not find driver` | Falta la extensión PDO del motor | Activa `pdo_sqlite` o `pdo_mysql` en `php.ini` y reinicia la terminal |
| `Database file at path ... database.sqlite does not exist` | No se creó el archivo SQLite | Paso 5, opción A |
| `SQLSTATE[HY000] [2002]` / `Connection refused` | MySQL no está encendido o el puerto es otro | Inicia MySQL en XAMPP; revisa `DB_HOST` y `DB_PORT` |
| `SQLSTATE[HY000] [1045] Access denied` | Usuario o contraseña incorrectos, o configuración en caché | Corrige el `.env` y ejecuta `php artisan config:clear` |
| `Port 3306 is already in use` (Docker) | XAMPP usa el 3306 | Detén MySQL de XAMPP o define `DB_MASTER_PORT=3307` |
| Error 419 "Page Expired" | Sesión vencida o `APP_URL` distinto de la URL abierta | Recarga la página; abre la app con la misma URL de `APP_URL` |
| Me pide verificar el correo | Las cuentas nuevas deben verificarse | Busca el enlace en `storage/logs/laravel.log` (con `MAIL_MAILER=log`); las cuentas de demostración ya están verificadas |
| El portal `/reservar/{slug}` da 404 | La organización está pendiente de aprobación o inactiva | Apruébala en **Superadmin → Solicitudes** |
| Cambié el `.env` y no se nota | Configuración en caché | `php artisan config:clear` |
| `npm ci` falla | `package-lock.json` y Node incompatibles | Actualiza Node a la versión LTS o usa `npm install` |
