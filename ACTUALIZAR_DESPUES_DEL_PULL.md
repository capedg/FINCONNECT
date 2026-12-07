# Actualizar el entorno después de un `git pull`

Guía corta para el equipo: qué ejecutar cada vez que se traen cambios de la rama `crespito/develop`, y qué trae cada migración nueva. Complementa el `MANUAL_INSTALACION_DOCKER.md`.

## Comandos

Con los contenedores encendidos (`docker compose up -d`):

```bash
composer install
npm install
npm run build
php artisan migrate
php artisan config:clear
```

> Usar `php artisan migrate`, **no** `migrate:fresh`: aplica solo las migraciones nuevas y conserva los datos.

Si se quieren las cuentas de prueba ya verificadas (sin confirmar correo):

```bash
php artisan db:seed
```

## Si usas Docker: credenciales

Las contraseñas ya no están en `docker-compose.yml` ni en `proxysql.cnf`: se toman del `.env` (`DB_PASSWORD`) y de `docker/proxysql/proxysql.cnf` (copia local de `docker/proxysql/proxysql.cnf.example`, no se versiona). Paso a paso en [`docs/CAMBIOS_DOCKER_CREDENCIALES.md`](docs/CAMBIOS_DOCKER_CREDENCIALES.md).

## Documentación

Toda la documentación técnica está en [`docs/`](docs/) (instalación, arquitectura, base de datos, rutas, guía de uso y despliegue). Los manuales en Word y PDF anteriores se movieron a `docs/manuales/`.

## Variables del `.env`

```env
APP_NAME=Fincconect
APP_TIMEZONE=America/Bogota
```

## Migraciones nuevas

| Migración | Qué hace |
|---|---|
| `2026_09_28_000000_add_reminder_sent_at_to_citas_table` | Agrega `recordatorio_enviado_at` a `citas`. La usa `php artisan citas:recordatorios` para no repetir el correo "Tu cita es mañana". |
| `2026_09_29_000000_create_registro_actividad_table` | Crea `registro_actividad`: auditoría de quién crea, edita, elimina, aprueba o rechaza. Se ve en **Administración → Actividad**. |
| `2026_10_01_000000_add_provider_fields_to_organizaciones_table` | Agrega a `organizaciones`: `tipo` (empresa o independiente), `documento` (NIT o cédula), `ciudad`, `sector`, `tamano_equipo`, `estado_aprobacion`, `motivo_rechazo`, `aprobada_at` y `aprobada_por`. **Las organizaciones existentes quedan aprobadas**, así que nada se despublica. |

Comprobar que se aplicaron:

```bash
php artisan migrate:status
docker exec -it finconnect_db_master mysql -u root finconnect -e "SHOW COLUMNS FROM organizaciones LIKE 'estado_aprobacion';"
```

> **Roles de mínimo privilegio (Eje 2):** el usuario de la aplicación necesita `SELECT, INSERT` sobre `registro_actividad`, sin `UPDATE` ni `DELETE`, para que la auditoría no se pueda alterar. Sobre `organizaciones` necesita además `UPDATE` (la aprobación cambia `estado_aprobacion`).

## Tareas programadas

Los recordatorios salen todos los días a las 8:00. En desarrollo, dejar corriendo en otra terminal:

```bash
php artisan schedule:work
```

## Funcionalidades nuevas para probar

| Funcionalidad | Dónde | Cómo probarla |
|---|---|---|
| Registro de prestadores | `/registro-prestador` (botón "Registrar organización" del inicio) | Registrarse como independiente o empresa. La cuenta queda **pendiente** y no se publica. |
| Solicitudes del superadmin | `/superadmin/solicitudes` | Entrar como `superadmin@plataforma.com`, aprobar o rechazar con motivo. Al prestador le llega un correo. |
| Explorar consultoras | `/cliente/explorar` | Entrar como `cliente@ejemplo.com`. Solo aparecen prestadores aprobados y con servicios. |

## Pruebas

```bash
php artisan test
```

Deben pasar las 103 pruebas (verificadas en SQLite). Una versión anterior de la suite se verificó también en MariaDB 10.4 (XAMPP); falta confirmarlas en el MySQL 8 de Docker.
