<?php

use App\Http\Controllers\Admin\AppointmentController;
use App\Http\Controllers\Admin\AvailabilityController;
use App\Http\Controllers\Admin\ClientController;
use App\Http\Controllers\Admin\ProfessionalController;
use App\Http\Controllers\Admin\ServiceController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\AvailabilityCalendarController;
use App\Http\Controllers\Client\ClientAppointmentController;
use App\Http\Controllers\Professional\ProfessionalAgendaController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PublicBookingController;
use App\Http\Controllers\SuperAdmin\OrganizationController;
use App\Http\Controllers\SuperAdmin\PlanController;
use App\Models\Organization;
use Illuminate\Foundation\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

// Página Principal de la Plataforma SaaS
Route::get('/', function () {
    // Directorio público: se muestran los servicios de cada organización aunque haya sesión de otro tenant
    $organizations = Organization::where('is_active', true)
        ->aprobadas()
        ->with(['services' => fn ($q) => $q->withoutGlobalScope('tenant')])
        ->limit(6)
        ->get();
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
        'organizations' => $organizations,
    ]);
});

// Página Pública de Reservas por Organización
Route::prefix('reservar/{slug}')->name('booking.')->middleware(\App\Http\Middleware\ScopeTenantFromSlug::class)->group(function () {
    Route::get('/', [PublicBookingController::class, 'show'])->name('show');
    Route::get('/slots', [PublicBookingController::class, 'getSlots'])->middleware('throttle:60,1')->name('slots');
    Route::post('/confirmar', [PublicBookingController::class, 'store'])->middleware('throttle:10,1')->name('store');
    Route::get('/exito/{code}', [PublicBookingController::class, 'success'])->name('success');
});

// Dashboard Central Adaptativo por Rol
Route::get('/dashboard', function (Request $request) {
    $user = $request->user();

    // 1. Vista de Superadmin: salud de la plataforma y de cada organización
    if ($user->rol === 'superadmin') {
        return Inertia::render('Dashboard', [
            'role' => 'superadmin',
            'health' => app(\App\Services\PlatformHealth::class)->build(),
            'metrics' => app(\App\Services\PlatformMetrics::class)->build(),
        ]);
    }

    // 2. Vista de Profesional / Consultor
    if ($user->rol === 'professional') {
        return redirect()->route('professional.agenda');
    }

    // 3. Vista de Cliente Final
    if ($user->rol === 'client') {
        $client = \App\Models\Client::withoutGlobalScopes()->where('user_id', $user->id)->first()
            ?? \App\Models\Client::withoutGlobalScopes()->where('email', $user->email)->first();
        $hasAppointments = $client && \App\Models\Appointment::withoutGlobalScopes()->where('cliente_id', $client->id)->exists();

        return redirect()->route($hasAppointments ? 'client.appointments' : 'client.explore');
    }

    // 4. Vista de Administrador de Organización: su dashboard gira alrededor del equipo
    $orgId = $user->organizacion_id;

    return Inertia::render('Dashboard', [
        'role' => 'admin',
        'insights' => $orgId ? app(\App\Services\OrganizationDashboard::class)->build($orgId) : null,
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

// Perfil de Usuario
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// Rutas de Superadministrador
Route::middleware(['auth', 'verified', 'role:superadmin'])->prefix('superadmin')->name('superadmin.')->group(function () {
    Route::resource('organizations', OrganizationController::class);
    Route::resource('plans', PlanController::class)->only(['index', 'store', 'update']);

    // Solicitudes de prestadores (aprobación antes de publicar)
    Route::get('solicitudes', [\App\Http\Controllers\SuperAdmin\ProviderRequestController::class, 'index'])->name('requests.index');
    Route::post('solicitudes/{organization}/aprobar', [\App\Http\Controllers\SuperAdmin\ProviderRequestController::class, 'approve'])->name('requests.approve');
    Route::post('solicitudes/{organization}/rechazar', [\App\Http\Controllers\SuperAdmin\ProviderRequestController::class, 'reject'])->name('requests.reject');
});

// Rutas de Administrador de Organización
Route::middleware(['auth', 'verified', 'role:superadmin,admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::resource('users', UserController::class)->except(['show']);
    Route::resource('professionals', ProfessionalController::class);
    Route::resource('services', ServiceController::class)->except(['show']);
    Route::resource('clients', ClientController::class);
    Route::get('desempeno', [\App\Http\Controllers\Admin\PerformanceController::class, 'index'])->name('performance.index');
    Route::post('cuenta/solicitar-revision', [\App\Http\Controllers\Admin\AccountReviewController::class, 'store'])->name('account.resubmit');
    Route::get('actividad', [\App\Http\Controllers\Admin\ActivityController::class, 'index'])->name('activity.index');
    Route::get('desempeno/exportar', [\App\Http\Controllers\Admin\PerformanceController::class, 'export'])->name('performance.export');

    // Disponibilidad
    Route::get('availability', [AvailabilityController::class, 'index'])->name('availability.index');

    // Citas y Agenda
    Route::get('appointments', [AppointmentController::class, 'index'])->name('appointments.index');
    Route::get('appointments/calendar', [AppointmentController::class, 'calendar'])->name('appointments.calendar');
    Route::post('appointments', [AppointmentController::class, 'store'])->name('appointments.store');
    Route::post('appointments/{appointment}/reschedule', [AppointmentController::class, 'reschedule'])->name('appointments.reschedule');
    Route::post('appointments/{appointment}/cancel', [AppointmentController::class, 'cancel'])->name('appointments.cancel');
    Route::post('appointments/{appointment}/status', [AppointmentController::class, 'updateStatus'])->name('appointments.status');
});

// Rutas de Profesionales / Consultores
Route::middleware(['auth', 'verified', 'role:superadmin,admin,professional'])->prefix('profesional')->name('professional.')->group(function () {
    Route::get('agenda', [ProfessionalAgendaController::class, 'index'])->name('agenda');
    Route::get('mi-disponibilidad', [ProfessionalAgendaController::class, 'myAvailability'])->name('availability');
    Route::post('citas/{appointment}/estado', [ProfessionalAgendaController::class, 'updateStatus'])->name('appointments.status');
});

// Calendario de disponibilidad (JSON para FullCalendar): el profesional gestiona la suya, el admin la de su equipo
Route::middleware(['auth', 'verified', 'role:superadmin,admin,professional'])->prefix('disponibilidad')->name('availability.calendar.')->group(function () {
    Route::get('eventos', [AvailabilityCalendarController::class, 'events'])->name('events');
    Route::post('franjas', [AvailabilityCalendarController::class, 'storeSlot'])->name('slots.store');
    Route::patch('franjas/{availability}', [AvailabilityCalendarController::class, 'updateSlot'])->name('slots.update');
    Route::delete('franjas/{availability}', [AvailabilityCalendarController::class, 'destroySlot'])->name('slots.destroy');
    Route::post('bloqueos', [AvailabilityCalendarController::class, 'storeBlock'])->name('blocks.store');
    Route::delete('bloqueos/{block}', [AvailabilityCalendarController::class, 'destroyBlock'])->name('blocks.destroy');
});

// Rutas de Clientes
Route::middleware(['auth', 'verified', 'role:superadmin,admin,client,user'])->prefix('cliente')->name('client.')->group(function () {
    Route::get('explorar', [\App\Http\Controllers\Client\ExploreController::class, 'index'])->name('explore');
    Route::get('mis-citas', [ClientAppointmentController::class, 'index'])->name('appointments');
    Route::post('citas/{appointment}/cancelar', [ClientAppointmentController::class, 'cancel'])->name('appointments.cancel');
});

// Vista previa de correos con datos de ejemplo (solo entorno local)
if (app()->environment('local')) {
    Route::get('/dev/correos/{nombre}', function (string $nombre) {
        $ejemplos = [
            'bienvenida' => ['emails.welcome', [
                'user_name' => 'Laura', 'company_name' => 'Consultores Andinos', 'role' => 'admin',
                'email_confirmation_url' => '#', 'expire_minutes' => 60,
            ]],
            'recuperacion' => ['emails.password-reset', [
                'user_email' => 'laura@ejemplo.com', 'reset_password_url' => '#',
                'request_date' => '24 de septiembre de 2026, 10:42 am', 'request_location' => 'Bogotá, Colombia',
                'expire_minutes' => 60,
            ]],
            'cita' => ['emails.appointment-confirmation', [
                'user_name' => 'Laura', 'service_name' => 'Consultoría financiera',
                'appointment_date' => 'Jueves, 26 de septiembre', 'appointment_time' => '10:00 am',
                'consultant_name' => 'Carlos Rodríguez', 'appointment_type' => 'Videollamada',
                'appointment_location' => null, 'booking_code' => 'CONS-4F9K2A',
                'confirmation_url' => '#', 'calendar_url' => '#',
            ]],
            'recordatorio' => ['emails.appointment-confirmation', [
                'user_name' => 'Laura', 'service_name' => 'Consultoría financiera',
                'appointment_date' => 'Jueves, 26 de septiembre', 'appointment_time' => '10:00 am',
                'consultant_name' => 'Carlos Rodríguez', 'appointment_type' => 'Videollamada',
                'appointment_location' => null, 'booking_code' => 'CONS-4F9K2A',
                'confirmation_url' => '#', 'calendar_url' => '#',
                'heading' => 'Tu cita es mañana',
                'intro' => 'Hola Laura. Te recordamos tu sesión de consultoría a las 10:00 am.',
            ]],
            'nueva-cita' => ['emails.new-appointment-professional', [
                'professional_name' => 'Carlos', 'client_name' => 'Laura Gómez', 'client_email' => 'laura@ejemplo.com',
                'client_notes' => 'Quiero revisar el flujo de caja del último trimestre.',
                'service_name' => 'Consultoría financiera', 'appointment_date' => 'Jueves, 26 de septiembre',
                'appointment_time' => '10:00 am', 'appointment_type' => 'Videollamada', 'appointment_location' => null,
                'agenda_url' => '#',
            ]],
        ];
        abort_unless(isset($ejemplos[$nombre]), 404);

        return view(...$ejemplos[$nombre]);
    });
}

require __DIR__.'/auth.php';
