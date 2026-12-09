# Guía de uso

Cómo usar Fincconect según el rol. Las cuentas de demostración están en `docs/INSTALLATION.md` § 8 (contraseña `admin123`).

## Cliente

**Para qué:** encontrar una consultora y reservar una asesoría.

1. **Reservar sin cuenta:** abre el enlace de la consultora (`/reservar/{slug}`, por ejemplo `/reservar/alpha-finanzas`).
   1. Elige el **servicio** (duración, modalidad y precio).
   2. Elige el **consultor**.
   3. Elige **día y hora**: solo aparecen los horarios realmente libres.
   4. Escribe tus **datos** y confirma. Recibes un **código de reserva** y un correo de confirmación; el día anterior llega un recordatorio.
2. **Con cuenta** (`/register`):
   - **Explorar consultoras** (`/cliente/explorar`): busca por servicio, especialidad, ciudad o nombre y filtra por independiente o empresa. **Agendar** lleva al portal de esa consultora.
   - **Mis reservas** (`/cliente/mis-citas`): próxima cita, citas siguientes, historial y cancelación de una cita futura (libera el horario).

![Portal de reservas](images/portal-reservas.jpg)
![Explorar consultoras](images/explorar-consultoras.jpg)

## Profesional (consultor)

**Para qué:** atender sus citas y definir cuándo atiende. Su cuenta la crea el administrador de su consultora.

- **Agenda** (`/profesional/agenda`): citas de hoy y de la semana, con cliente, servicio y modalidad; también su enlace de reservas para compartir.
- **Cerrar citas:** marcar cada cita pasada como **Realizada** o **No asistió**. Las citas pasadas sin cerrar se resaltan.
- **Mi disponibilidad** (`/profesional/mi-disponibilidad`):
  - **Horario semanal:** arrastrar sobre el calendario crea una franja que se repite cada semana; se puede mover, estirar o eliminar.
  - **Bloquear fecha:** marca vacaciones o imprevistos para un día concreto.
  - Los clientes solo pueden reservar dentro de esas franjas.

![Disponibilidad](images/disponibilidad.jpg)

## Administrador de consultora

**Para qué:** gestionar al equipo y la operación de su consultora (no atiende citas, salvo que sea un consultor independiente).

| Sección | Qué hace |
|---|---|
| **Dashboard** | Consultores activos, ocupación de la semana, citas de hoy, citas sin cerrar, asistencia del mes y consultores sin horario; lista "Requiere tu atención" |
| **Citas** | Lista con filtros (estado, fecha, consultor, búsqueda, "sin cerrar"); crear, reprogramar, cancelar y cambiar estado |
| **Calendario** | Citas del equipo por mes, semana o lista, con un color por consultor |
| **Profesionales** | Agregar, editar, pausar o eliminar consultores; crear su cuenta de acceso; ficha con carga semanal e historial |
| **Desempeño** | Tabla mensual por consultor; botón **Exportar CSV** (se abre directo en Excel) |
| **Servicios** | Catálogo con duración, precio, modalidad y consultores que lo prestan |
| **Clientes** | Base de clientes con su historial |
| **Disponibilidad** | Elegir un consultor y editar su horario |
| **Usuarios** | Cuentas de acceso de la consultora |
| **Actividad** | Auditoría: quién reservó, canceló, reprogramó, creó, editó o eliminó, filtrable por tipo y periodo |

El botón **Página de reservas** del menú abre el portal público de la consultora (solo si está aprobada).

![Dashboard del administrador](images/dashboard-admin.jpg)

## Prestador nuevo (consultor independiente o empresa)

1. En la página de inicio, **Registrar organización** lleva a `/registro-prestador`.
2. Elige **Consultor independiente** o **Empresa consultora**, completa los datos (cédula o NIT, especialidad o sector, ciudad…) y crea tu acceso eligiendo un plan.
3. Verifica tu correo con el enlace que te llega.
4. Mientras tu cuenta está **pendiente de verificación** puedes crear servicios, tu disponibilidad y citas, pero **nada es público** hasta que el equipo de Fincconect la apruebe.
5. Si la solicitud es rechazada, verás el motivo; corrige lo indicado y pulsa **Ya corregí, revisar de nuevo**.

El consultor independiente es administrador y consultor a la vez: en su menú aparecen además **Mi agenda** y **Mi disponibilidad**.

![Registro de prestadores](images/registro-prestador.jpg)

## Superadministrador

**Para qué:** operar la plataforma SaaS.

- **Dashboard:** ingresos estimados por plan, organizaciones activas, ingreso mensual recurrente, salud de cada organización frente a su plan y alertas.
- **Solicitudes** (`/superadmin/solicitudes`): revisar prestadores nuevos. **Aprobar y publicar** o **Rechazar** con motivo obligatorio; el prestador recibe un correo en ambos casos. El contador amarillo del menú indica cuántas hay pendientes.
- **Organizaciones:** crear, editar, activar o desactivar consultoras.
- **Planes SaaS:** precio y límites de cada plan.
- **Usuarios:** cuentas de todas las organizaciones.

![Solicitudes](images/solicitudes-superadmin.jpg)
![Dashboard del superadmin](images/dashboard-superadmin.jpg)

## Para todos los roles

- **Modo claro / oscuro:** botón en la parte inferior del menú lateral; la preferencia se recuerda.
- **Mi perfil:** datos personales y cambio de contraseña (mínimo 8 caracteres con letras y números).
