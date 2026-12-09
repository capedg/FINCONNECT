# Despliegue

> **Estado actual:** Fincconect se ejecuta en local (SQLite o XAMPP) y la base de datos en Docker. **Todavía no está desplegado en un proveedor de nube.** Este documento describe el despliegue propuesto (sección 17 del documento del proyecto) y la lista de verificación para hacerlo.

## 1. Arquitectura propuesta

| Componente | Producción (AWS) | Demostración sin costo (Oracle Cloud Always Free) |
|---|---|---|
| Aplicación Laravel + build de React | Amazon EC2 o ECS (contenedores) | Una VM con PHP, Nginx y el mismo `docker-compose.yml` |
| Base de datos | Amazon RDS for MySQL con Multi-AZ | MySQL maestro-réplica + ProxySQL en Docker |
| Correo | Amazon SES | Cualquier SMTP |
| Respaldos | Snapshots automáticos de RDS + S3 | `mysqldump` y snapshots de volumen (Eje 4) |
| Tarea programada | EventBridge o cron en EC2 | cron en la VM |
| Monitoreo | CloudWatch | `storage/logs` + `docker logs` |
| Dominio y HTTPS | Route 53 + AWS Certificate Manager | Dominio propio + Let's Encrypt |

## 2. Variables de entorno de producción

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://tu-dominio.com
APP_TIMEZONE=America/Bogota
SESSION_SECURE_COOKIE=true
MAIL_MAILER=smtp            # o ses
EMAIL_ASSET_BASE_URL=https://tu-dominio.com
DB_CONNECTION=mysql
DB_HOST=…                   # endpoint de RDS o 127.0.0.1:6033 con ProxySQL
DB_PASSWORD=…               # secreto del servidor, nunca en Git
```

Con `APP_ENV=production` la política de contraseñas además rechaza contraseñas filtradas (`AppServiceProvider`).

## 3. Pasos en el servidor

```bash
git clone https://github.com/stiven515/Consultoria.git && cd Consultoria
composer install --no-dev --optimize-autoloader
npm ci && npm run build
cp .env.example .env        # completar con los valores de producción
php artisan key:generate
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan storage:link
```

- La raíz del sitio web (Nginx o Apache) debe apuntar a **`public/`**, nunca a la raíz del proyecto.
- `storage/` y `bootstrap/cache/` deben tener permisos de escritura para el usuario del servidor web.
- **No** ejecutar `db:seed` en producción: crea cuentas de demostración con contraseña conocida.

Cron para los recordatorios diarios:

```cron
* * * * * cd /ruta/Consultoria && php artisan schedule:run >> /dev/null 2>&1
```

## 4. Lista de verificación antes de publicar

- [ ] `APP_DEBUG=false` y `APP_ENV=production`.
- [ ] HTTPS activo (el middleware `SecurityHeaders` agrega HSTS automáticamente bajo HTTPS).
- [ ] Contraseñas de base de datos y SMTP solo en el `.env` del servidor.
- [ ] Contraseñas de Docker cambiadas respecto de las que quedaron en el historial de Git (`docs/CAMBIOS_DOCKER_CREDENCIALES.md`).
- [ ] Sin cuentas de demostración (`admin123`).
- [ ] Cron de `schedule:run` configurado.
- [ ] Respaldo automático de la base de datos configurado y probado.
- [ ] `php artisan test` en verde contra una copia del entorno.

## 5. Actualizar una versión desplegada

```bash
git pull
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan migrate --force
php artisan config:cache && php artisan route:cache && php artisan view:cache
```
