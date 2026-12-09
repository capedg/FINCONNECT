# Rutas y endpoints

Fincconect **no expone una API REST pública**: es una aplicación Laravel + Inertia, así que casi todas las rutas devuelven páginas de React (respuestas Inertia) o redirecciones tras un formulario. Las únicas respuestas JSON son las del calendario de disponibilidad, la consulta de horarios libres del portal público y los eventos del calendario del administrador.

Esta tabla se generó con `php artisan route:list --except-vendor` (89 rutas). Para verla actualizada:

```bash
php artisan route:list --except-vendor
```

## Cómo se protegen las rutas

| Middleware | Qué hace |
|---|---|
| `auth` | Exige sesión iniciada |
| `verified` | Exige correo verificado |
| `role:a,b` | Solo esos roles; el superadmin siempre pasa. Un profesional o un cliente sin permiso es redirigido a su panel; otros roles reciben 403 |
| `ScopeTenantFromSlug` | En `/reservar/{slug}` fija la organización del portal; responde 404 si no existe o no está aprobada |
| `throttle:n,1` | Límite de n intentos por minuto (registro, reserva, consulta de horarios) |
| `SecurityHeaders` | Cabeceras de seguridad en todas las respuestas web |

Los controladores están en `app/Http/Controllers/`.

## Endpoints JSON

| Endpoint | Entrada | Respuesta |
|---|---|---|
| `GET /reservar/{slug}/slots` | `profesional_id`, `servicio_id`, `fecha` (AAAA-MM-DD) | `{ "slots": ["09:00", …], "count": n }` |
| `GET /disponibilidad/eventos` | `start`, `end` (fechas); `professional_id` (un admin lo envía para editar a un consultor; sin él, edita su propio perfil si es consultor independiente) | Lista de eventos de FullCalendar (franjas semanales y bloqueos) |
| `POST /disponibilidad/franjas` | `dia_semana` (0–6), `hora_inicio`, `hora_fin` (HH:MM), `intervalo_minutos` | `201 { "message": "Franja agregada." }`; `422` si se cruza con otra |
| `PATCH /disponibilidad/franjas/{id}` | Igual que el anterior | `200 { "message": "Franja actualizada." }` |
| `DELETE /disponibilidad/franjas/{id}` | — | `200 { "message": "Franja eliminada." }` |
| `POST /disponibilidad/bloqueos` | `fecha` (AAAA-MM-DD, de hoy en adelante), `todo_el_dia` (booleano); si no es todo el día, `hora_inicio` y `hora_fin`; `motivo` opcional | `201 { "message": "Bloqueo agregado." }` |
| `DELETE /disponibilidad/bloqueos/{id}` | — | `200 { "message": "Bloqueo eliminado." }` |
| `GET /admin/appointments/calendar` (con `Accept: application/json`) | `start`, `end`, `profesional_id` | Citas del rango con color por consultor |

Las peticiones `POST`, `PATCH` y `DELETE` requieren el token CSRF de la sesión (Axios lo envía automáticamente desde la app).

## 1. Público (sin sesión)

| Método | Ruta | Nombre | Acción |
|---|---|---|---|
| GET | `/` | — | Closure |
| GET | `/reservar/{slug}` | `booking.show` | PublicBookingController@show |
| POST | `/reservar/{slug}/confirmar` | `booking.store` | PublicBookingController@store |
| GET | `/reservar/{slug}/exito/{code}` | `booking.success` | PublicBookingController@success |
| GET | `/reservar/{slug}/slots` | `booking.slots` | PublicBookingController@getSlots |

## 2. Autenticación, perfil y panel

| Método | Ruta | Nombre | Acción |
|---|---|---|---|
| GET | `/confirm-password` | `password.confirm` | Auth\ConfirmablePasswordController@show |
| POST | `/confirm-password` | — | Auth\ConfirmablePasswordController@store |
| GET | `/dashboard` | `dashboard` | Closure |
| GET | `/dev/correos/{nombre}` | — | Closure |
| POST | `/email/verification-notification` | `verification.send` | Auth\EmailVerificationNotificationController@store |
| GET | `/forgot-password` | `password.request` | Auth\PasswordResetLinkController@create |
| POST | `/forgot-password` | `password.email` | Auth\PasswordResetLinkController@store |
| GET | `/login` | `login` | Auth\AuthenticatedSessionController@create |
| POST | `/login` | — | Auth\AuthenticatedSessionController@store |
| POST | `/logout` | `logout` | Auth\AuthenticatedSessionController@destroy |
| PUT | `/password` | `password.update` | Auth\PasswordController@update |
| DELETE | `/profile` | `profile.destroy` | ProfileController@destroy |
| GET | `/profile` | `profile.edit` | ProfileController@edit |
| PATCH | `/profile` | `profile.update` | ProfileController@update |
| GET | `/register` | `register` | Auth\RegisteredUserController@create |
| POST | `/register` | — | Auth\RegisteredUserController@store |
| GET | `/registro-prestador` | `provider.register` | Auth\ProviderRegistrationController@create |
| POST | `/registro-prestador` | — | Auth\ProviderRegistrationController@store |
| POST | `/reset-password` | `password.store` | Auth\NewPasswordController@store |
| GET | `/reset-password/{token}` | `password.reset` | Auth\NewPasswordController@create |
| GET | `/verify-email` | `verification.notice` | Auth\EmailVerificationPromptController |
| GET | `/verify-email/{id}/{hash}` | `verification.verify` | Auth\VerifyEmailController |

## 3. Superadministrador (rol superadmin)

| Método | Ruta | Nombre | Acción |
|---|---|---|---|
| GET | `/superadmin/organizations` | `superadmin.organizations.index` | SuperAdmin\OrganizationController@index |
| POST | `/superadmin/organizations` | `superadmin.organizations.store` | SuperAdmin\OrganizationController@store |
| GET | `/superadmin/organizations/create` | `superadmin.organizations.create` | SuperAdmin\OrganizationController@create |
| DELETE | `/superadmin/organizations/{organization}` | `superadmin.organizations.destroy` | SuperAdmin\OrganizationController@destroy |
| GET | `/superadmin/organizations/{organization}` | `superadmin.organizations.show` | SuperAdmin\OrganizationController@show |
| PUT|PATCH | `/superadmin/organizations/{organization}` | `superadmin.organizations.update` | SuperAdmin\OrganizationController@update |
| GET | `/superadmin/organizations/{organization}/edit` | `superadmin.organizations.edit` | SuperAdmin\OrganizationController@edit |
| GET | `/superadmin/plans` | `superadmin.plans.index` | SuperAdmin\PlanController@index |
| POST | `/superadmin/plans` | `superadmin.plans.store` | SuperAdmin\PlanController@store |
| PUT|PATCH | `/superadmin/plans/{plan}` | `superadmin.plans.update` | SuperAdmin\PlanController@update |
| GET | `/superadmin/solicitudes` | `superadmin.requests.index` | SuperAdmin\ProviderRequestController@index |
| POST | `/superadmin/solicitudes/{organization}/aprobar` | `superadmin.requests.approve` | SuperAdmin\ProviderRequestController@approve |
| POST | `/superadmin/solicitudes/{organization}/rechazar` | `superadmin.requests.reject` | SuperAdmin\ProviderRequestController@reject |

## 4. Administrador de consultora (roles admin y superadmin)

| Método | Ruta | Nombre | Acción |
|---|---|---|---|
| GET | `/admin/actividad` | `admin.activity.index` | Admin\ActivityController@index |
| GET | `/admin/appointments` | `admin.appointments.index` | Admin\AppointmentController@index |
| POST | `/admin/appointments` | `admin.appointments.store` | Admin\AppointmentController@store |
| GET | `/admin/appointments/calendar` | `admin.appointments.calendar` | Admin\AppointmentController@calendar |
| POST | `/admin/appointments/{appointment}/cancel` | `admin.appointments.cancel` | Admin\AppointmentController@cancel |
| POST | `/admin/appointments/{appointment}/reschedule` | `admin.appointments.reschedule` | Admin\AppointmentController@reschedule |
| POST | `/admin/appointments/{appointment}/status` | `admin.appointments.status` | Admin\AppointmentController@updateStatus |
| GET | `/admin/availability` | `admin.availability.index` | Admin\AvailabilityController@index |
| GET | `/admin/clients` | `admin.clients.index` | Admin\ClientController@index |
| POST | `/admin/clients` | `admin.clients.store` | Admin\ClientController@store |
| GET | `/admin/clients/create` | `admin.clients.create` | Admin\ClientController@create |
| DELETE | `/admin/clients/{client}` | `admin.clients.destroy` | Admin\ClientController@destroy |
| GET | `/admin/clients/{client}` | `admin.clients.show` | Admin\ClientController@show |
| PUT|PATCH | `/admin/clients/{client}` | `admin.clients.update` | Admin\ClientController@update |
| GET | `/admin/clients/{client}/edit` | `admin.clients.edit` | Admin\ClientController@edit |
| POST | `/admin/cuenta/solicitar-revision` | `admin.account.resubmit` | Admin\AccountReviewController@store |
| GET | `/admin/desempeno` | `admin.performance.index` | Admin\PerformanceController@index |
| GET | `/admin/desempeno/exportar` | `admin.performance.export` | Admin\PerformanceController@export |
| GET | `/admin/professionals` | `admin.professionals.index` | Admin\ProfessionalController@index |
| POST | `/admin/professionals` | `admin.professionals.store` | Admin\ProfessionalController@store |
| GET | `/admin/professionals/create` | `admin.professionals.create` | Admin\ProfessionalController@create |
| DELETE | `/admin/professionals/{professional}` | `admin.professionals.destroy` | Admin\ProfessionalController@destroy |
| GET | `/admin/professionals/{professional}` | `admin.professionals.show` | Admin\ProfessionalController@show |
| PUT|PATCH | `/admin/professionals/{professional}` | `admin.professionals.update` | Admin\ProfessionalController@update |
| GET | `/admin/professionals/{professional}/edit` | `admin.professionals.edit` | Admin\ProfessionalController@edit |
| GET | `/admin/services` | `admin.services.index` | Admin\ServiceController@index |
| POST | `/admin/services` | `admin.services.store` | Admin\ServiceController@store |
| GET | `/admin/services/create` | `admin.services.create` | Admin\ServiceController@create |
| DELETE | `/admin/services/{service}` | `admin.services.destroy` | Admin\ServiceController@destroy |
| PUT|PATCH | `/admin/services/{service}` | `admin.services.update` | Admin\ServiceController@update |
| GET | `/admin/services/{service}/edit` | `admin.services.edit` | Admin\ServiceController@edit |
| GET | `/admin/users` | `admin.users.index` | Admin\UserController@index |
| POST | `/admin/users` | `admin.users.store` | Admin\UserController@store |
| GET | `/admin/users/create` | `admin.users.create` | Admin\UserController@create |
| DELETE | `/admin/users/{user}` | `admin.users.destroy` | Admin\UserController@destroy |
| PUT|PATCH | `/admin/users/{user}` | `admin.users.update` | Admin\UserController@update |
| GET | `/admin/users/{user}/edit` | `admin.users.edit` | Admin\UserController@edit |

## 5. Profesional (roles professional, admin y superadmin)

| Método | Ruta | Nombre | Acción |
|---|---|---|---|
| GET | `/profesional/agenda` | `professional.agenda` | Professional\ProfessionalAgendaController@index |
| POST | `/profesional/citas/{appointment}/estado` | `professional.appointments.status` | Professional\ProfessionalAgendaController@updateStatus |
| GET | `/profesional/mi-disponibilidad` | `professional.availability` | Professional\ProfessionalAgendaController@myAvailability |

## 6. Calendario de disponibilidad: endpoints JSON

| Método | Ruta | Nombre | Acción |
|---|---|---|---|
| POST | `/disponibilidad/bloqueos` | `availability.calendar.blocks.store` | AvailabilityCalendarController@storeBlock |
| DELETE | `/disponibilidad/bloqueos/{block}` | `availability.calendar.blocks.destroy` | AvailabilityCalendarController@destroyBlock |
| GET | `/disponibilidad/eventos` | `availability.calendar.events` | AvailabilityCalendarController@events |
| POST | `/disponibilidad/franjas` | `availability.calendar.slots.store` | AvailabilityCalendarController@storeSlot |
| DELETE | `/disponibilidad/franjas/{availability}` | `availability.calendar.slots.destroy` | AvailabilityCalendarController@destroySlot |
| PATCH | `/disponibilidad/franjas/{availability}` | `availability.calendar.slots.update` | AvailabilityCalendarController@updateSlot |

## 7. Cliente (roles client, user, admin y superadmin)

| Método | Ruta | Nombre | Acción |
|---|---|---|---|
| POST | `/cliente/citas/{appointment}/cancelar` | `client.appointments.cancel` | Client\ClientAppointmentController@cancel |
| GET | `/cliente/explorar` | `client.explore` | Client\ExploreController@index |
| GET | `/cliente/mis-citas` | `client.appointments` | Client\ClientAppointmentController@index |

> `/dev/correos/{nombre}` solo existe cuando `APP_ENV=local`: sirve para previsualizar las plantillas de correo con datos de ejemplo.
