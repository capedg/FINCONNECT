# Cambios en Docker: credenciales fuera del repositorio

**Para:** George (responsable de la infraestructura Docker / Ejes 1 a 4)
**Motivo:** el repositorio se publica en GitHub para el profesor y no debe contener contraseñas.
**Rama:** `crespito/develop`

Este documento explica **qué cambió, por qué, qué tienes que hacer tú después del `git pull` y cómo comprobar que todo sigue funcionando**. Ningún cambio toca la lógica de la aplicación; solo la forma en que se entregan las contraseñas a los contenedores.

---

## 1. Resumen de cambios

| Archivo | Antes | Ahora |
|---|---|---|
| `docker-compose.yml` | `MYSQL_ROOT_PASSWORD: secret` escrito en el archivo (maestro) | `MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}` leído del `.env` (maestro y réplica) |
| `docker-compose.yml` | `MYSQL_DATABASE: finconnect` fijo | `${DB_DATABASE:-finconnect}` (mismo valor por defecto) |
| `docker-compose.yml` | puerto `3306:3306` fijo | `${DB_MASTER_PORT:-3306}:3306` (mismo valor por defecto; configurable si XAMPP ocupa el 3306) |
| `docker-compose.yml` | el maestro no tenía `restart: always` | ahora lo tiene, igual que la réplica y ProxySQL |
| `proxysql.cnf` (raíz) | versionado con `root/secret`, `app_backend/PassSeguro_2026!` y `admin:admin` | **eliminado del repositorio** |
| `docker/proxysql/proxysql.cnf.example` | — | **nuevo**: misma configuración, con `CAMBIAR_...` en lugar de contraseñas |
| `.gitignore` | — | ignora `docker/proxysql/proxysql.cnf` y `proxysql.cnf` para que nadie vuelva a subirlos |

Lo que **no** cambió: nombres de contenedores, imágenes, comandos de MySQL (`server-id`, `binlog`, tuning de InnoDB), red, volúmenes y puertos de ProxySQL (6033 y 6032). Tus volúmenes `mysql_master_data` y `mysql_slave_data` **conservan los datos**.

---

## 2. Por qué

1. El profesor (y cualquiera) podrá clonar el repositorio público: las contraseñas versionadas quedarían expuestas.
2. Docker Compose lee automáticamente el archivo `.env` que está junto a `docker-compose.yml`, que es el mismo `.env` de Laravel. Así hay **una sola fuente** de credenciales: lo que usa Laravel para conectarse es lo que usa MySQL.
3. La sintaxis `${DB_PASSWORD:?mensaje}` hace que Docker **se niegue a arrancar** con un mensaje claro si falta la variable, en vez de crear una base de datos con una contraseña vacía.

> ⚠️ **Importante:** las contraseñas anteriores (`secret`, `PassSeguro_2026!`, `admin:admin`) **siguen en el historial de Git**, aunque ya no estén en la versión actual. Borrarlas del archivo no las borra del historial. Por eso, en el paso 4 se recomienda **cambiarlas**.

---

## 3. Qué hacer después del `git pull` (paso a paso)

### 3.1 Traer los cambios

```bash
git pull origin crespito/develop
```

Git **borrará** `proxysql.cnf` de la raíz porque ya no está versionado. Si tenías cambios propios en ese archivo, cópialo antes del pull:

```bash
cp proxysql.cnf proxysql.cnf.respaldo
```

### 3.2 Revisar tu `.env`

Tu `.env` debe tener estas variables (los valores son los tuyos; aquí se muestran los que venías usando):

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=6033
DB_DATABASE=finconnect
DB_USERNAME=root
DB_PASSWORD=secret          # la misma contraseña de root que ya tienen tus volúmenes
SESSION_DRIVER=file
# Opcional: si XAMPP ocupa el 3306
# DB_MASTER_PORT=3307
```

> Si `DB_PASSWORD` coincide con la contraseña con la que se crearon tus volúmenes, **no hay que recrear nada**. MySQL solo usa `MYSQL_ROOT_PASSWORD` la primera vez que inicializa un volumen vacío; con volúmenes existentes, la contraseña real es la que ya está guardada dentro de MySQL.

### 3.3 Crear tu `proxysql.cnf` local a partir de la plantilla

```bash
cp docker/proxysql/proxysql.cnf.example docker/proxysql/proxysql.cnf
```

Edita `docker/proxysql/proxysql.cnf` y reemplaza:

| Marcador | Valor |
|---|---|
| `CAMBIAR_DB_PASSWORD` | el mismo valor de `DB_PASSWORD` del `.env` |
| `CAMBIAR_APP_DB_PASSWORD` | la contraseña del usuario `app_backend` que creaste en el Eje 2 |
| `CAMBIAR_PROXYSQL_ADMIN` | una contraseña para la consola de administración de ProxySQL |

Este archivo está en `.gitignore`: **nunca se sube**.

### 3.4 Validar la configuración y levantar

```bash
docker compose config        # muestra la configuración final con las variables ya resueltas; si falta DB_PASSWORD, falla con un mensaje claro
docker compose up -d
docker compose ps            # los tres contenedores deben aparecer "running"
```

### 3.5 Comprobar que Laravel sigue conectando

```bash
php artisan config:clear
php artisan migrate:status
docker exec -it finconnect_db_master mysql -u root -p -e "SHOW DATABASES;"
```

(`-p` pide la contraseña en vez de escribirla en el comando, así no queda en el historial de la terminal).

---

## 4. Recomendado: cambiar las contraseñas que quedaron en el historial

Como `secret` y `PassSeguro_2026!` ya son públicas en el historial, conviene cambiarlas en tu entorno:

```sql
-- Dentro de: docker exec -it finconnect_db_master mysql -u root -p
ALTER USER 'root'@'%' IDENTIFIED BY 'NUEVA_CONTRASEÑA_ROOT';
ALTER USER 'app_backend'@'%' IDENTIFIED BY 'NUEVA_CONTRASEÑA_APP';
FLUSH PRIVILEGES;
```

Después actualiza `DB_PASSWORD` en el `.env` y los valores de `docker/proxysql/proxysql.cnf`. Si ProxySQL ya cargó sus usuarios en su base interna, actualízalos también desde la consola de administración (puerto 6032):

```sql
UPDATE mysql_users SET password='NUEVA_CONTRASEÑA_ROOT' WHERE username='root';
UPDATE mysql_users SET password='NUEVA_CONTRASEÑA_APP' WHERE username='app_backend';
LOAD MYSQL USERS TO RUNTIME;
SAVE MYSQL USERS TO DISK;
```

> Ajusta `'root'@'%'` / `'app_backend'@'%'` al host con el que creaste cada usuario (`SELECT user, host FROM mysql.user;`).

---

## 5. Observación pendiente (no se cambió)

`docker-compose.yml` **no monta** el archivo de ProxySQL dentro del contenedor, así que ProxySQL arranca con su configuración por defecto (o la que hayas cargado a mano por la consola 6032). No lo cambié para no alterar tu entorno. Si quieres que use el archivo, agrega al servicio `finconnect_proxysql`:

```yaml
    volumes:
      - ./docker/proxysql/proxysql.cnf:/etc/proxysql.cnf:ro
```

Ten en cuenta que ProxySQL **solo lee ese archivo cuando su base interna está vacía** (primer arranque). Si ya existe, usa `docker compose down` y elimina el volumen de ProxySQL, o carga los cambios por la consola con `LOAD ... FROM CONFIG`.

---

## 6. Acción pendiente en `MANUAL_INSTALACION_DOCKER.md`

Tu manual **no se modificó** (es tu documento), pero antes de publicar el repositorio conviene que lo revises, porque contiene datos que no deberían ser públicos:

| Línea aprox. | Contenido | Sugerencia |
|---|---|---|
| 30, 215 | `DB_PASSWORD=secret` | `DB_PASSWORD=<tu_contraseña>` |
| 147, 160 | `${DB_PASSWORD:-secret}` | Actualizar al compose nuevo: `${DB_PASSWORD:?Define DB_PASSWORD en el archivo .env}` |
| 221, 237, 240, 243 y otras | `mysql -u root -psecret …`, `MASTER_PASSWORD='secret'` | `mysql -u root -p …` (pide la contraseña) y `MASTER_PASSWORD='<contraseña>'` |
| 360, 392 | `IDENTIFIED BY 'PassSeguro_2026!'`, `-pPassSeguro_2026!` | `IDENTIFIED BY '<contraseña_app_backend>'` |
| 704 | Tu correo personal (`…@gmail.com`) en una salida de consulta | Reemplazarlo por un correo de ejemplo (`usuario@ejemplo.com`) |

Para encontrarlas todas:

```bash
grep -n "secret\|PassSeguro\|@gmail" MANUAL_INSTALACION_DOCKER.md
```

## 7. Revertir (si algo falla)

```bash
git log --oneline -- docker-compose.yml          # ubica el commit anterior a este cambio
git checkout <commit_anterior> -- docker-compose.yml
cp proxysql.cnf.respaldo proxysql.cnf            # si guardaste tu copia
```

Y avisa al equipo para revisarlo juntos.
