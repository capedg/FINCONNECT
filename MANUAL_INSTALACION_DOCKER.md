# 🚀 Manual de Instalación e Infraestructura - Finconnect Platform

---

## 📋 Manual de Instalación y Despliegue con Docker

### 1. Requisitos Previos
* **Docker Desktop** (Activo y ejecutándose).
* **Git** (`git --version`).
* **PHP 8.2+** y **Composer** (para ejecución de comandos artisan locales).

---

### 2. Configuración de Entorno (`.env`)
Asegúrate de configurar las variables del archivo `.env` apuntando al balanceador ProxySQL (puerto `6033`) y utilizando el driver de sesión `file` para garantizar la estabilidad entre réplicas:

env```
APP_NAME=Finconnect
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=[http://127.0.0.1:8000](http://127.0.0.1:8000)

# Conexión de Base de Datos vía ProxySQL
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=6033
DB_DATABASE=finconnect
DB_USERNAME=root
DB_PASSWORD=secret```

# Driver de Sesión en Archivo (Evita bucles CSRF en replicación)
SESSION_DRIVER=file


❓ Solución de Problemas Comunes en Entorno Docker

1. "SQLSTATE[HY000] [1045] Access denied for user 'root'@'localhost'"
Ocurre porque Laravel guardó en caché credenciales viejas con contraseña.

Solución: Elimina la caché de la configuración y reintenta:

Bash
php artisan config:clear
php artisan migrate:fresh

2. "Error: Port 3306 is already in use / Address already in use"
Ocurre si XAMPP o un servicio de MySQL local se está ejecutando al mismo tiempo que Docker.

Solución:

Abre el XAMPP Control Panel.

Haz clic en Stop en el servicio de MySQL.

Ejecuta de nuevo docker compose up -d.

3. "Base table or view already exists: Table X already exists"
Pasa cuando hay datos creados a mano en MySQL que chocan con las migraciones.

Solución: Limpia completamente las tablas para que Laravel las gestione:

Bash
php artisan migrate:fresh --seed

4. "Entro a la página y se ve en blanco"Ve a la carpeta public/ en el proyecto.Si existe el archivo hot, elimínalo.Vuelve a ejecutar npm run build y refresca el navegador.



🛠️ Comandos Clave del Día a Día en Docker

Acción                               Comando
Iniciarentorno                       docker compose up -d 
Detener contenedor                   docker compose down
Verificar logs de MySQL              docker logs finconnect_db
Ingresar a la consola MySQL          docker exec -it finconnect_db mysql -u root finconnect
Reconstruir base de datos completa   php artisan migrate:fresh --seed
Iniciar servidor Web                 php artisan serve




¡Entendido! Si vas a colocar este contenido directamente en un archivo Markdown (.md), por ejemplo en el README.md de tu repositorio de GitHub o GitLab, es fundamental que la sintaxis de las listas, bloques de código YAML/SQL/ENV/CMD y el diagrama de Mermaid estén perfectamente formateados para que la plataforma lo renderize sin fallos.

Aquí tienes el bloque completo tal cual debes pegarlo en tu archivo DOCUMENTACION_EJE1.md:

Markdown
# 🏛️ Eje 1: Arquitectura de Alta Disponibilidad (HA) y Balanceo de Carga

**Proyecto:** Finconnect Platform

---

### 📋 Resumen Ejecutivo
Para evitar un **Punto Único de Falla** (*Single Point of Failure*) cuando múltiples organizaciones (*Tenants*) interactúan simultáneamente con la plataforma, la capa de persistencia se dividió en tres contenedores orquestados con Docker:

1. **`finconnect_db_master` (Maestro):** Se encarga de las operaciones de escritura (`INSERT`, `UPDATE`, `DELETE`), garantizando la integridad transaccional al crear registros, agendar citas o actualizar datos.
2. **`finconnect_db_slave` (Esclavo):** Se encarga de las consultas de lectura (`SELECT`), absorbiendo la carga al consultar catálogos, horarios y reportes. Sincroniza los datos desde el Maestro en tiempo real mediante replicación asíncrona.
3. **`finconnect_proxysql` (Balanceador L7):** Actúa como proxy e intermediario inteligente. La aplicación en Laravel envía todas las consultas al puerto `6033` y ProxySQL decide dinámicamente a qué nodo enviarla según la regla de la sentencia SQL.

---

### 1. Descripción de la Arquitectura
Para garantizar un rendimiento óptimo bajo alta concurrencia de múltiples empresas reservando citas de manera simultánea, se diseñó una topología de base de datos distribuida que elimina el riesgo de colapso por carga:

- **Nodo Maestro (`finconnect_db_master`):** Procesa de forma exclusiva las transacciones de escritura (`INSERT`, `UPDATE`, `DELETE`).
- **Nodo Esclavo (`finconnect_db_slave`):** Replica de forma asíncrona al Maestro y absorbe la carga de lecturas masivas (`SELECT` en catálogos, agendas y disponibilidades).
- **Balanceador L7 (`ProxySQL`):** Capa intermedia que analiza las sentencias SQL en tiempo real y enruta el tráfico según las reglas configuradas.

---

### 2. Diagrama de la Arquitectura de Infraestructura

mermaid
```
graph TD
    subgraph Cliente / Aplicación
        A[Laravel App - Finconnect]
    end

    subgraph Capa de Balanceo & Enrutamiento
        B[ProxySQL - Puerto 6033]
    end

    subgraph Capa de Base de Datos Distribuida (HA)
        C[(MySQL Master - Escrituras)]
        D[(MySQL Slave - Lecturas)]
    end

    %% Flujos de tráfico
    A -->|Consultas SQL| B
    B -->|Regla: INSERT / UPDATE / DELETE| C
    B -->|Regla: SELECT| D
    C -.->|Replicación Binlog / Asíncrona| D 
```

. Configuración de Servicios en docker-compose.yml
YAML
version: '3.8'

services:
  # Nodo Maestro (Escrituras)
  finconnect_db_master:
    image: mysql:8.0
    container_name: finconnect_db_master
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD:-secret}
      MYSQL_DATABASE: ${DB_DATABASE:-finconnect}
    command: --server-id=1 --log-bin=mysql-bin --binlog-format=ROW
    ports:
      - "3306:3306"
    networks:
      - finconnect_network

  # Nodo Esclavo (Lecturas - Replicación)
  finconnect_db_slave:
    image: mysql:8.0
    container_name: finconnect_db_slave
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD:-secret}
    command: --server-id=2 --relay-log=mysql-relay-bin --read-only=1
    depends_on:
      - finconnect_db_master
    networks:
      - finconnect_network

  # ProxySQL (Balanceador y Router de Consultas)
  finconnect_proxysql:
    image: proxysql/proxysql:latest
    container_name: finconnect_proxysql
    ports:
      - "6033:6033" # Puerto de tráfico de la aplicación
      - "6032:6032" # Puerto de administración ProxySQL
    depends_on:
      - finconnect_db_master
      - finconnect_db_slave
    networks:
      - finconnect_network

networks:
  finconnect_network:
    driver: bridge

. Reglas de Enrutamiento Inteligente en ProxySQL
ProxySQL clasifica las consultas enviadas por Laravel utilizando expresiones regulares (Regex):

Hostgroup 0 (Master): Destinado a operaciones DDL/DML (INSERT, UPDATE, DELETE, CREATE, etc.).

Hostgroup 1 (Slave): Destinado a consultas de lectura (SELECT).

Comandos SQL ejecutados en ProxySQL (Puerto 6032):

SQL
-- Enrutamiento de Lecturas (SELECT) hacia el Nodo Esclavo (Hostgroup 1)
INSERT INTO mysql_query_rules (rule_id, active, match_pattern, destination_hostgroup, apply) VALUES (1, 1, '^SELECT.*FOR UPDATE$', 0, 1);
INSERT INTO mysql_query_rules (rule_id, active, match_pattern, destination_hostgroup, apply) VALUES (2, 1, '^SELECT', 1, 1);

-- Enrutamiento de Escrituras (INSERT/UPDATE/DELETE) hacia el Nodo Maestro (Hostgroup 0)
INSERT INTO mysql_query_rules (rule_id, active, match_pattern, destination_hostgroup, apply) VALUES (3, 1, '^.*', 0, 1);

-- Cargar en memoria runtime y guardar en disco
LOAD MYSQL QUERY RULES TO RUNTIME;
SAVE MYSQL QUERY RULES TO DISK;


5. Configuración en la Capa de Aplicación (Laravel)
Se configura el archivo .env para que el entorno de Laravel se conecte a la capa balanceada de ProxySQL por el puerto 6033:

Code snippet
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=6033
DB_DATABASE=finconnect
DB_USERNAME=root
DB_PASSWORD=secret

6. Verificación y Pruebas de Replicación y Balanceo
Estado de Replicación en el Nodo Esclavo:

DOS
docker exec -it finconnect_db_slave mysql -u root -psecret -e "SHOW SLAVE STATUS\G;"
Resultado esperado: Slave_IO_Running: Yes y Slave_SQL_Running: Yes.


Monitoreo de Distribución de Tráfico en ProxySQL:

DOS
docker exec -it finconnect_proxysql mysql -u admin -padmin -P6032 -h127.0.0.1 -e "SELECT hostgroup, schemaname, digest_text, count_star FROM stats_mysql_query_digest ORDER BY count_star DESC LIMIT 10;"
Resultado esperado: Muestra las consultas SELECT procesadas en el hostgroup 1 (Slave) y los comandos de modificación/sesión en el hostgroup 0 (Master).

### 6.1 Procedimiento de Resincronización Manual y Verificación del Nodo Esclavo

En caso de reinicio de contenedores o pérdida de variables de réplica en memoria, se ejecuta la secuencia de reasignación de coordenadas del binlog hacia el Maestro:

1. **Obtener las coordenadas actuales del log binario en el Maestro:**
   ```cmd
   docker exec -it finconnect_db_master mysql -u root -psecret -e "SHOW MASTER STATUS\G;"

1.1 **Reconfigurar la conexión y reanudar el proceso en el Esclavo:**
docker exec -it finconnect_db_slave mysql -u root -psecret -e "STOP SLAVE; CHANGE MASTER TO MASTER_HOST='finconnect_db_master', MASTER_USER='root', MASTER_PASSWORD='secret', MASTER_LOG_FILE='mysql-bin.000007', MASTER_LOG_POS=157, GET_MASTER_PUBLIC_KEY=1; START SLAVE;"

1.2 Verificación de la Replicación en Tiempo Real:
docker exec -it finconnect_db_slave mysql -u root -psecret -e "SHOW SLAVE STATUS\G;"

📊 Evidencia de Replicación Exitosa en Consola

Slave_IO_State: Waiting for source to send event
                  Master_Host: finconnect_db_master
             Slave_IO_Running: Yes
            Slave_SQL_Running: Yes
       Seconds_Behind_Master: 0
     Slave_SQL_Running_State: Replica has read all relay log; waiting for more updates

nálisis técnico del resultado:

Slave_IO_Running: Yes y Slave_SQL_Running: Yes certifican que los dos hilos principales de replicación están activos y saludables.

Seconds_Behind_Master: 0 confirma que el nodo esclavo está en sincronización total en tiempo real con el maestro.

Con esta evidencia incluida, la documentación del **Eje 1** queda totalmente respaldada por los datos reales de tu terminal.


---

### 🛠️ 7. Posibles Fallas y Comandos de Diagnóstico / Solución

#### 🔴 Falla 1: Error `1049: Unknown database 'finconnect'` al conectar vía ProxySQL
* **Causa:** La base de datos `finconnect` no se ha creado en el nodo Esclavo o ProxySQL no ha registrado el esquema en Runtime.
* **Comandos de solución:**
  ```cmd
  :: 1. Crear la base de datos en el Esclavo
  docker exec -it finconnect_db_slave mysql -u root -psecret -e "CREATE DATABASE IF NOT EXISTS finconnect;"

  :: 2. Actualizar el esquema del usuario root en ProxySQL
  docker exec -it finconnect_proxysql mysql -u admin -padmin -P6032 -h127.0.0.1 -e "UPDATE mysql_users SET default_schema='finconnect' WHERE username='root'; LOAD MYSQL USERS TO RUNTIME; SAVE MYSQL USERS TO DISK;"


🔴 Falla 2: Desincronización de tablas o datos entre el Máster y el Esclavo
Causa: La replicación se detuvo o se ejecutaron migraciones/seeds directamente en un solo contenedor sin replicación automática habilitada.

Comando de solución (Sincronización Rápida por Dump):


docker exec -i finconnect_db_master mysqldump -u root -psecret finconnect | docker exec -i

🔴 Falla 3: Advertencias de autenticación en los logs de ProxySQL (Access denied for monitoring user)
Causa: ProxySQL intenta hacer comprobaciones de salud (Health Checks) con un usuario de monitoreo que no coincide con la clave del servidor MySQL.

Comando de solución:

DOS
docker exec -it finconnect_proxysql mysql -u admin -padmin -P6032 -h127.0.0.1 -e "UPDATE global_variables SET variable_value='monitor:secret' WHERE variable_name LIKE 'mysql-monitor_%'; LOAD MYSQL VARIABLES TO RUNTIME; SAVE MYSQL VARIABLES TO DISK;"

🔴 Falla 4: Error 419 PAGE EXPIRED en Laravel al usar SESSION_DRIVER=database
Causa: Inconsistencia de replicación asíncrona; el token de sesión o CSRF recién guardado en el Máster aún no se ha replicado en el Esclavo cuando ProxySQL intenta leerlo.

Solución:

En el archivo .env, cambiar el driver a sesión por archivos:

Code snippet
SESSION_DRIVER=file


Limpiar las cachés de Laravel en la consola:

php artisan config:clear
php artisan cache:clear


Comandos de Inspección Rápida

Ver los registros en tiempo real de ProxySQL:
docker logs -f finconnect_proxysql


Verificar qué nodos están configurados en ProxySQL y su estado (ONLINE/OFFLINE):

docker exec -it finconnect_proxysql mysql -u admin -padmin -P6032 -h127.0.0.1 -e "SELECT hostgroup_id, hostname, port, status FROM mysql_servers;


Verificar los usuarios registrados dentro de ProxySQL:
docker exec -it finconnect_proxysql mysql -u admin -padmin -P6032 -h127.0.0.1 -e "SELECT username, default_hostgroup, default_schema FROM mysql_users;"











# Eje 2: Seguridad de la Información y Hardening de Base de Datos
**Responsable:** Brandon Estiven Rodriguez Rodriguez

Este eje establece las políticas de seguridad a nivel del motor de base de datos MySQL 8.0 para la plataforma **Finconnect**. Se implementa el **Control de Acceso Basado en Roles (RBAC)**, el **Principio de Mínimo Privilegio**, mecanismos de defensa activa contra inyecciones SQL destructivas y cifrado de datos en tránsito y en reposo.

---

## 🛠️ 1. Implementación de Roles y Principio de Mínimo Privilegio (RBAC)

Se eliminó el uso del usuario superadministrador (`root`) para las conexiones de la aplicación en producción. En su lugar, se configuraron roles restringidos para aislar permisos.

### 1.1 Creación de Roles y Usuarios Operativos

```sql
-- 1. Creación de roles de seguridad
CREATE ROLE IF NOT EXISTS 'finconnect_app_role';
CREATE ROLE IF NOT EXISTS 'finconnect_reportes';

-- 2. Privilegios limitados a CRUD (sin permisos DDL como DROP, ALTER o TRUNCATE)
GRANT SELECT, INSERT, UPDATE, DELETE ON finconnect.* TO 'finconnect_app_role';

-- 3. Privilegios de solo lectura para auditoría
GRANT SELECT ON finconnect.* TO 'finconnect_reportes';

-- 4. Creación del usuario Backend y asignación de rol
CREATE USER IF NOT EXISTS 'app_backend'@'%' IDENTIFIED BY 'PassSeguro_2026!';
GRANT 'finconnect_app_role' TO 'app_backend'@'%';
SET DEFAULT ROLE ALL TO 'app_backend'@'%';

-- 5. Creación del usuario de auditoría
CREATE USER IF NOT EXISTS 'auditor'@'%' IDENTIFIED BY 'Auditoria_2026!';
GRANT 'finconnect_reportes' TO 'auditor'@'%';
SET DEFAULT ROLE ALL TO 'auditor'@'%';

FLUSH PRIVILEGES;

🧪 2. Pruebas de Verificación y Mitigación de Riesgos (Hardening)
2.1 Verificación de Usuarios y Roles en el Motor
Se comprobó la existencia de los usuarios operativos creados en el diccionario de datos de MySQL:

Comando ejecutado:

docker exec -it finconnect_db_master mysql -u root finconnect -e "SELECT User, Host FROM mysql.user WHERE User IN ('app_backend', 'auditor');"

Resultado en consola:
+-------------+------+
| User        | Host |
+-------------+------+
| app_backend | %    |
| auditor     | %    |
+-------------+------+

2.2 Prueba Combinada de Permisos (Lectura Permitida vs. Bloqueo de Inyección SQL Destructiva)
Se realizó una simulación donde la aplicación intenta consultar datos legítimos (SELECT) y, dentro de la misma instrucción, se inyecta un comando destructivo (DROP TABLE):

Comando ejecutado:

docker exec -it finconnect_db_master mysql -u app_backend -pPassSeguro_2026! finconnect -e "SELECT id, nombre FROM usuarios LIMIT 2; DROP TABLE usuarios;"

Resultado en consola:

mysql: [Warning] Using a password on the command line interface can be insecure.
+----+---------------------+
| id | nombre              |
+----+---------------------+
|  1 | Super Administrador |
|  2 | Administrador Alpha |
+----+---------------------+
ERROR 1142 (42000) at line 1: DROP command denied to user 'app_backend'@'localhost' for table 'usuarios'

Explicación técnica: La primera parte de la consulta (SELECT) se ejecuta exitosamente devolviendo las filas solicitadas. Sin embargo, en el instante en que el motor procesa el comando DROP TABLE usuarios;, salta el ERROR 1142. Esto demuestra que la base de datos está blindada contra ataques de Inyección SQL destructiva, ya que el usuario app_backend carece de permisos de modificación de estructura (DDL).


🔐 3. Cifrado de Información en Tránsito y Reposo
3.1 Cifrado en Tránsito (TLS/SSL)
Se confirmó que el motor MySQL tiene activa la capa de cifrado TLS/SSL para proteger el tráfico de red entre los contenedores de Laravel y MySQL:

Comando de verificación:

docker exec -it finconnect_db_master mysql -u root -e "SHOW VARIABLES LIKE 'have_ssl';"

Resultados en consola:

+---------------+-------+
| Variable_name | Value |
+---------------+-------+
| have_ssl      | YES   |
+---------------+-------+

3.2 Cifrado en Reposo (TDE) y Cifrado a Nivel de Aplicación
Para garantizar la confidencialidad de la información confidencial (como documentos de identidad o contraseñas), se aplicó una estrategia de cifrado híbrido:

1. Cifrado de Esquema (TDE a nivel de Base de Datos):

Primero que todo en esta parte se entra en : docker exec -it finconnect_db_master mysql -u root finconnect
se usa el comando:

ALTER DATABASE finconnect ENCRYPTION='Y';

Resultado en consola:
Query OK, 1 row affected (0.01 sec)

2. Cifrado de Datos Sensibles mediante Algoritmos Simétricos (AES-256):
Los campos críticos se cifran en la capa de aplicación (Laravel) antes de ser guardados en la base de datos. Se probó la función de cifrado simétrico en el motor:

Igual que el anterior debemos estar en: docker exec -it finconnect_db mysql -u root finconnect

Comando SQL ejecutado:
SELECT HEX(AES_ENCRYPT('1018459201', 'LlaveSecretaFinconnect2026')) AS documento_cifrado;

Resultado en consola:
+----------------------------------+
| documento_cifrado                |
+----------------------------------+
| 0160DD15FE78B1A77072D8C58C41CD39 |
+----------------------------------+

### 🎓 Puntos clave que debes memorizar de esta consola:

1. **`User IN ('app_backend', 'auditor')`**: Muestra que los dos usuarios de la app existen sin permisos de root.
2. **`SELECT` ok + `ERROR 1142`**: Es la **prueba reina de la seguridad**. Muestra que la app puede leer datos normalmente, pero si un hacker intenta meter un `DROP TABLE usuarios;`, la base de datos lo bloquea de inmediato.
3. **`ALTER DATABASE finconnect ENCRYPTION='Y'`**: Activa la política de cifrado del espacio de tablas.
4. **`AES_ENCRYPT` (`0160DD15FE78...`)**: Demuestra cómo los documentos de identidad quedan transformados en un texto cifrado e ilegible en el disco.

Matriz de Control de Seguridad(Hardening)

Amenaza Evaluada              Mecanismo de Control Aplicado           Resultado de la Prueba

Acceso Irrestricto            Uso de rol finconnect_app_role en       Aprobado (Usuarios creados con host %)
de Aplicación                 lugar de root

Ataque Destructivo            Remoción de privilegios DDL             Aprobado (ERROR 1142 al intentar eliminar tablas)
(DROP TABLE)

Intercepción de Tráfico       Enforzamiento de canal seguro TLS/SSL   Aprobado (have_ssl = YES)
(MITM)

Lectura Directa de Datos      Cifrado de esquema y datos vía AES-256  Aprobado (0160DD15FE78B1A77072D8...)
Sensibles


# ⚡ Eje 3: Optimización Física, Tuning de InnoDB y Particionamiento
**Responsable:** Brayan Estiven Vidales Montoya

Este eje se enfoca en maximizar la eficiencia del motor de almacenamiento **InnoDB** y reducir el costo de operaciones de Entrada/Salida (I/O) en disco para la plataforma **Finconnect**. Se implementan técnicas de **particionamiento horizontal por rango** en tablas de alto crecimiento auditables y se optimizan los parámetros globales de memoria en MySQL.

---

## 🛠️ 1. Particionamiento Horizontal por Rango (`Historial_Citas`)

La tabla `Historial_Citas` registra la traza JSON de auditoría para cada reserva, por lo que experimenta un crecimiento exponencial (*Data Bloat*). Para evitar un escaneo secuencial completo (*Full Table Scan*), se aplica **Particionamiento por Rango Mensual** sobre la columna temporal `fecha_Registro`.

### 1.1 Preparación de la Clave Primaria Compuesta
Para que InnoDB permita el particionamiento, la columna de rango debe pertenecer a la clave primaria:

```sql
-- Reestructuración de la PK para admitir el particionamiento
ALTER TABLE Historial_Citas DROP PRIMARY KEY, ADD PRIMARY KEY (id, fecha_Registro);```


1.2 Remoción Temporal de Claves Foráneas (FK)
Dado que MySQL no admite particionamiento en tablas con restricciones FOREIGN KEY activas, se desactivan las verificaciones y se remueven temporalmente las FKs:

SQL
SET FOREIGN_KEY_CHECKS = 0;

ALTER TABLE historial_citas DROP FOREIGN KEY historial_citas_cita_id_foreign;
ALTER TABLE historial_citas DROP FOREIGN KEY historial_citas_organizacion_id_foreign;
ALTER TABLE historial_citas DROP FOREIGN KEY historial_citas_user_id_foreign;


1.3 Aplicación del Particionamiento por Rango (Compatibilidad TIMESTAMP)
Debido a que la columna created_at es de tipo TIMESTAMP (dependiente de zona horaria), se utiliza la función determinista UNIX_TIMESTAMP() para definir los cortes mensuales:

SQL
ALTER TABLE historial_citas 
PARTITION BY RANGE (UNIX_TIMESTAMP(created_at)) (
    PARTITION p202610 VALUES LESS THAN (UNIX_TIMESTAMP('2026-11-01 00:00:00')),
    PARTITION p202611 VALUES LESS THAN (UNIX_TIMESTAMP('2026-12-01 00:00:00')),
    PARTITION p202612 VALUES LESS THAN (UNIX_TIMESTAMP('2027-01-01 00:00:00')),
    PARTITION p_futuro VALUES LESS THAN MAXVALUE
);

-- Reactivación de la verificación de llaves foráneas
SET FOREIGN_KEY_CHECKS = 1;

1.4 Pruebas de Verificación y Podado de Particiones (Partition Pruning)
Verificación de particiones creadas en el diccionario de datos:

SQL
SELECT PARTITION_NAME, TABLE_ROWS 
FROM INFORMATION_SCHEMA.PARTITIONS 
WHERE TABLE_NAME = 'historial_citas';

Comprobación de consulta optimizada (Partition Pruning):

SQL
EXPLAIN SELECT * FROM historial_citas 
WHERE created_at >= '2026-10-01 00:00:00' AND created_at <= '2026-10-31 23:59:59';
Resultado: La columna partitions del EXPLAIN muestra únicamente p202610. El motor descarta automáticamente las demás particiones, reduciendo el consumo de I/O en disco.

## ⚙️ 2. Tuning del Motor de Almacenamiento InnoDB

Para acelerar la velocidad de respuesta en consultas transaccionales complejas sobre índices clave (como `idx_profesional_fecha` y `idx_disp_prof_dia`), se optimizaron las variables de rendimiento del motor MySQL 8.0.

### 2.1 Aplicación de Parámetros de Rendimiento (`docker-compose.yml`)

En lugar de montar un archivo de configuración externo `.cnf`, los parámetros de rendimiento de InnoDB se inyectaron directamente en la directiva `command` del contenedor `finconnect_db_master` dentro del `docker-compose.yml`:

```yaml
  finconnect_db_master:
    image: mysql:8.0
    container_name: finconnect_db_master
    environment:
      MYSQL_ROOT_PASSWORD: secret
      MYSQL_DATABASE: finconnect
    command: >
      --server-id=1 
      --log-bin=mysql-bin 
      --binlog-format=ROW 
      --innodb-buffer-pool-size=1G 
      --innodb-flush-log-at-trx-commit=2
    ports:
      - "3306:3306"

## 🛠️ 3. Matriz de Errores Comunes y Soluciones (Eje 3)

| Error Detectado en Consola | Causa Raíz | Solución Aplicada |
| :--- | :--- | :--- |
| **`ERROR 1506 (HY000): Foreign keys are not yet supported in conjunction with partitioning`** | MySQL no permite particionar una tabla InnoDB que tenga restricciones `FOREIGN KEY` activas. | Desactivar la verificación con `SET FOREIGN_KEY_CHECKS = 0;`, eliminar las FKs con `ALTER TABLE ... DROP FOREIGN KEY`, aplicar el `ALTER TABLE PARTITION BY` y reactivar las verificaciones con `SET FOREIGN_KEY_CHECKS = 1;`. |

| **`ERROR 1486 (HY000): Constant, random or timezone-dependent expressions in (sub)partitioning function are not allowed`** | Uso de funciones como `YEAR()` o `MONTH()` sobre columnas de tipo `TIMESTAMP` (sensibles a zonas horarias). | Convertir los cortes de rango a valores enteros Unix usando `PARTITION BY RANGE (UNIX_TIMESTAMP(created_at))` y los límites con `UNIX_TIMESTAMP('YYYY-MM-DD HH:MM:SS')`. |


| **`ERROR 1503 (HY000): A PRIMARY KEY must include all columns in the table's partitioning function`** | La columna utilizada para particionar (`created_at`) no forma parte de la clave primaria. | Reestructurar la clave primaria compuesta antes de particionar mediante: `ALTER TABLE historial_citas DROP PRIMARY KEY, ADD PRIMARY KEY (id, created_at);`. |```

| **Error de Sintaxis YAML en `docker-compose.yml` (`command: >`)** | Mal nivel de sangría (espacios/tabulaciones) en las sublíneas de los parámetros del comando en Docker Compose. | Ajustar la sangría de las sublíneas bajo `command:` para que tengan una tabulación hacia adentro respecto al atributo principal. |
| **`cat: /etc/mysql/conf.d/custom_innodb.cnf: No such file or directory`** | Intento de consultar un archivo de configuración externo que no fue montado como volumen en el contenedor. | Pasar los parámetros de InnoDB directamente como banderas de línea de comandos en el servicio de MySQL dentro del `docker-compose.yml` (`--innodb-buffer-pool-size=1G`). |








# Eje 4: Continuidad de Negocio, Backups y Recuperación (BDR)
**Responsable:** Jorge Jaird Pineda Care

Este eje define la estrategia para garantizar la alta disponibilidad y la integridad de los datos en la plataforma **Finconnect**, asegurando respaldos en caliente sin interrupción del servicio y una recuperación ágil ante incidentes o fallos críticos (*Disaster Recovery*).

---

## 🛠️ Arquitectura de Respaldo y Recuperación

La estrategia se estructura en dos niveles de protección diseñados para entornos contenerizados:

1. **Nivel Lógico (Hot Logical Backups):**
   Generación de copias de seguridad de la estructura y datos a través del socket interno del contenedor MySQL (`finconnect_db_master`) sin detener el servicio ni bloquear transacciones mediante el motor InnoDB (`--single-transaction`).
2. **Nivel Físico (Snapshots de Volúmenes Persistentes):**
   Creación de instantáneas comprimidas del volumen de datos de Docker (`cun_mysql_data`), lo que permite restaurar el motor completo a nivel de disco ante fallos graves o corrupción de la infraestructura del contenedor.

---

## 🚀 Paso a Paso de Implementación

### Paso 1: Configurar y Verificar la Base de Datos

  1. Comprueba que el contenedor de MySQL esté activo y la base de datos `finconnect` sea accesible:
    ```cmd
    docker exec -it finconnect_db_master mysql -u root -e "SHOW DATABASES;"```

   
1. Verifica el estado de los archivos de registro y almacenamiento dentro del contenedor:

docker exec -it finconnect_db_master mysql -u root -e "SHOW VARIABLES LIKE 'log_bin';"

Salida esperada:

+---------------+-------+
| Variable_name | Value |
+---------------+-------+
| log_bin       | ON    |
+---------------+-------+


Paso 2: Generar un Backup Completo en Caliente (Hot Backup)
Ejecuta el respaldo de forma no bloqueante directamente desde la terminal de tu máquina host hacia la carpeta del proyecto:

DOS
# 1. Crear el directorio de respaldos si no existe
mkdir database\backups

# 2. Generar la copia completa de la base de datos en caliente
docker exec finconnect_db_master mysqldump -u root --single-transaction --quick --lock-tables=false finconnect > database\backups\backup_inicial.sql

Nota técnica: La bandera --single-transaction aprovecha el aislamiento MVCC de InnoDB para leer datos consistentes sin bloquear las operaciones de lectura o escritura de los usuarios activos en la plataforma web.


Paso 3: Respaldo Físico del Volumen de Datos (Disaster Recovery)
Para saber el nombre del volumen de datos:
docker volume ls

Nota de Infraestructura: En la arquitectura distribuida existen dos volúmenes persistentes activos:

cun_mysql_master_data: Almacena la información transaccional y binlogs del nodo Maestro.

cun_mysql_slave_data: Almacena los datos replicados del nodo Esclavo.

(Nota: El volumen antiguo cun_mysql_data corresponde al entorno monolítico previo e inactivo).

Para respaldar directamente el volumen persistente principal del Máster (cun_mysql_master_data) y congelar el estado físico del disco en un archivo comprimido .tar:
docker run --rm -v cun_mysql_master_data:/var/lib/mysql -v "%cd%\database\backups":/backup ubuntu tar cvf /backup/snapshot_volumen.tar -C /var/lib/mysql .
Este comando genera el archivo snapshot_volumen.tar dentro de database\backups\, conteniendo la imagen física exacta del almacenamiento en disco del volumen cun_mysql_master_data.

Verificación: Si revisas la carpeta database\backups desde la terminal o el explorador de VS Code, verás los dos archivos generados:

backup_inicial.sql (Copia lógica rápida en SQL)

snapshot_volumen.tar (Snapshot físico completo del disco en archivo .tar)

Paso 3.1: Simulación de Incidente de Borrado Accidental
Para verificar el funcionamiento de la estrategia BDR, simulamos un desastre realizando un borrado masivo de la tabla de usuarios:

1. Ejecutar el borrado de la tabla:
docker exec -it finconnect_db_master mysql -u root finconnect -e "DELETE FROM usuarios;"

2. Verificar que la tabla quedó vacía:
docker exec -it finconnect_db_master mysql -u root finconnect -e "SELECT * FROM usuarios;"

Salida esperada de la consulta (confirmando la pérdida de datos):

C:\proyect_1\cun>docker exec -it finconnect_db_master mysql -u root finconnect -e "SELECT * FROM usuarios;"

Empty set (0.00 sec)

### Whats next:
    Try Docker Debug for seamless, persistent debugging tools in any container or image → docker debug finconnect_db
    Learn more at https://docs.docker.com/go/debug-cli/

C:\proyect_1\cun>



Paso 4: Procedimiento de Recuperación Ante Incidente (Restauración)
Si ocurre una pérdida accidental de datos o un fallo grave en el servicio:

1. Restauración desde el Respaldo Lógico

1.1 Reconstruye la base de datos aplicando el último respaldo en caliente:

docker exec -i finconnect_db_master mysql -u root finconnect < database\backups\backup_inicial.sql

1.2 Confirmar la Recuperación
Una vez ejecutado el comando de importación, vuelve a consultar la tabla de usuarios para verificar la restitución de la información:
docker exec -it finconnect_db_master mysql -u root finconnect -e "SELECT id, nombre, email FROM usuarios;"

Salida observada tras la restauración exitosa:

+----+-------------------------+---------------------------+
| id | nombre                  | email                     |
+----+-------------------------+---------------------------+
|  1 | Super Administrador     | superadmin@plataforma.com |
|  2 | Administrador Alpha     | admin@consultorias.com    |
|  3 | Gerencia Alpha          | admin@alpha.com           |
|  4 | Carlos Mendoza          | carlos.mendoza@alpha.com  |
|  5 | Valeria Torres          | valeria.torres@alpha.com  |
|  6 | Mauricio G�mez          | cliente@ejemplo.com       |
|  7 | Directora Nexus         | admin@nexus.com           |
|  8 | Jorge Jaird Pineda Care | george.jaird23@gmail.com  |
+----+-------------------------+---------------------------+

2. Restauración desde Instantánea de Volumen (Fallo General de Docker)
En caso de corrupción total del contenedor, caída del servidor o fallo crítico en el servicio de MySQL:

2.1 Detén los servicios activos:

docker compose down

2.2 Recrea el entorno restaurando los datos persistentes e iniciando de nuevo el contenedor de forma limpia:

docker compose up -d



2.2 Nivel Físico: Instantáneas de Volúmenes Persistent (Disaster Recovery)
Propósito: Congelar el estado físico real en disco (/var/lib/mysql) dentro de un archivo .tar.

Mecanismo: Un contenedor ligero de soporte (Ubuntu) se monta temporalmente sobre el volumen cun_mysql_master_data y comprime la estructura física del almacenamiento.

Ventaja: Permite una restauración rápida Bare-Metal o migración total de servidor si la base de datos o el contenedor sufren corrupción severa.

Frecuencia sugerida: Semanal o previo a mantenimientos críticos / despliegues de gran escala.

Comando de creación del Snapshot .tar:
docker run --rm -v cun_mysql_master_data:/var/lib/mysql -v "%cd%\database\backups":/backup ubuntu tar cvf /backup/snapshot_volumen.tar -C /var/lib/mysql .

2.3 Procedimiento de Restauración Ante Incidentes
Caso A: Incidentes Leves / Borrado Accidental de Datos (Restauración Lógica)

Inyección del script .sql de respaldo:

cmd /c "type database\backups\backup_inicial.sql | docker exec -i finconnect_db_master mysql -u root -psecret finconnect"

Confirmación de recuperación:
docker exec -it finconnect_db_master mysql -u root -psecret finconnect -e "SELECT id, nombre, email FROM usuarios LIMIT 5;"

Caso B: Corrupción Total de Docker / Fallo de Disco (Restauración Física)
Detener la infraestructura:
docker compose down

Restaurar la imagen física del archivo .tar en el volumen persistente:
docker run --rm -v cun_mysql_master_data:/var/lib/mysql -v "%cd%\database\backups":/backup ubuntu tar xvf /backup/snapshot_volumen.tar -C /var/lib/mysql

Reiniciar los servicios:
docker compose up -d





Matriz de Métricas BDR

Métrica                Meta Prometida     Mecanismo de Control
RPO(Recovery point     <15 min            Frecuencia de snapshots y respaldos lógicos
Objective)

RTO (Recovery Time     <3 min             Restauración automatizada vía CLI de Docker
Objective)

Impacto en Producción  0% Downtime        Backups en caliente con --single-transaction

