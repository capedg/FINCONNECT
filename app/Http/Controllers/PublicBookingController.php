<?php

namespace App\Http\Controllers;

use App\Mail\AppointmentConfirmed;
use App\Mail\NewAppointmentForProfessional;
use App\Models\Appointment;
use App\Models\Organization;
use App\Models\Professional;
use App\Models\Service;
use App\Services\BookingService;
use App\Services\PlanLimitService;
use InvalidArgumentException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Throwable;

/**
 * Portal público de reservas: /reservar/{slug}.
 *
 * No requiere sesión. El middleware ScopeTenantFromSlug ya limitó todas las consultas a la
 * organización del slug y responde 404 si no existe o no está aprobada; aun así, cada acción
 * vuelve a comprobar que el servicio y el profesional pertenecen a esa organización.
 */
class PublicBookingController extends Controller
{
    public function __construct(
        protected BookingService $bookingService,
        protected PlanLimitService $planLimitService
    ) {}

    /** Página del portal con los servicios y profesionales activos de la organización. */
    public function show(string $slug)
    {
        $organization = Organization::where('slug', $slug)
            ->where('is_active', true)
            ->with(['services' => function ($q) {
                $q->where('is_active', true)->with('professionals');
            }, 'professionals' => function ($q) {
                $q->where('is_active', true)->with('services');
            }])
            ->firstOrFail();

        return Inertia::render('Booking/PublicBooking', [
            'organization' => $organization,
            'services' => $organization->services,
            'professionals' => $organization->professionals,
        ]);
    }

    /**
     * JSON con los turnos libres: GET /reservar/{slug}/slots?profesional_id&servicio_id&fecha.
     *
     * @return \Illuminate\Http\JsonResponse  {"slots": ["09:00", ...], "count": n}
     */
    public function getSlots(string $slug, Request $request)
    {
        $organization = Organization::where('slug', $slug)->where('is_active', true)->firstOrFail();

        $request->validate([
            'profesional_id' => 'required|exists:profesionales,id',
            'servicio_id' => 'required|exists:servicios,id',
            'fecha' => 'required|date|after_or_equal:today',
        ]);

        $professional = Professional::where('id', $request->profesional_id)
            ->where('organizacion_id', $organization->id)
            ->firstOrFail();

        $service = Service::where('id', $request->servicio_id)
            ->where('organizacion_id', $organization->id)
            ->firstOrFail();

        $slots = $this->bookingService->getAvailableSlots($professional, $service, $request->fecha);

        return response()->json([
            'slots' => $slots,
            'count' => count($slots),
        ]);
    }

    /**
     * Confirma la reserva. Respeta el límite de citas del plan, delega la escritura en
     * BookingService (transacción anti doble reserva) y envía los correos al cliente y al
     * profesional; un fallo de correo no deshace la reserva. Los errores internos nunca se
     * muestran al público.
     */
    public function store(string $slug, Request $request)
    {
        $organization = Organization::where('slug', $slug)->where('is_active', true)->firstOrFail();

        if (!$this->planLimitService->canBookAppointment($organization)) {
            return back()->with('error', 'El límite de reservas para esta organización ha sido alcanzado este mes.');
        }

        // El servicio y el profesional deben pertenecer a la organización del portal
        $validated = $request->validate([
            'servicio_id' => ['required', Rule::exists('servicios', 'id')->where('organizacion_id', $organization->id)],
            'profesional_id' => ['required', Rule::exists('profesionales', 'id')->where('organizacion_id', $organization->id)],
            'fecha' => 'required|date|after_or_equal:today',
            'hora_inicio' => 'required|date_format:H:i',
            'modalidad' => 'required|in:presencial,virtual',
            'nombre' => 'required|string|max:255',
            'email' => 'required|email:rfc|max:255',
            'telefono' => 'nullable|string|max:50',
            'notas' => 'nullable|string|max:500',
        ]);

        $bookingData = [
            'profesional_id' => $validated['profesional_id'],
            'servicio_id' => $validated['servicio_id'],
            'fecha' => $validated['fecha'],
            'hora_inicio' => $validated['hora_inicio'],
            'modalidad' => $validated['modalidad'],
            'notas_cliente' => $validated['notas'] ?? null,
            'estado' => 'confirmada',
            'cliente' => [
                'nombre' => $validated['nombre'],
                'email' => $validated['email'],
                'telefono' => $validated['telefono'] ?? null,
            ],
        ];

        try {
            $appointment = $this->bookingService->bookAppointment($bookingData);

            // Un fallo del correo no debe deshacer una reserva ya guardada
            try {
                Mail::to($validated['email'])->send(new AppointmentConfirmed($appointment));
            } catch (Throwable $mailError) {
                report($mailError);
            }

            // Aviso al consultor de su nueva cita (independiente del correo al cliente)
            try {
                if ($appointment->professional?->email) {
                    Mail::to($appointment->professional->email)->send(new NewAppointmentForProfessional($appointment));
                }
            } catch (Throwable $mailError) {
                report($mailError);
            }

            return redirect()->route('booking.success', [
                'slug' => $slug,
                'code' => $appointment->codigo_reserva,
            ]);
        } catch (InvalidArgumentException $e) {
            // Errores de negocio (turno ocupado, datos faltantes): el mensaje es seguro para el cliente
            return back()->with('error', $e->getMessage());
        } catch (Throwable $e) {
            // Nunca mostrar detalles internos (SQL, rutas) en el portal público
            report($e);
            return back()->with('error', 'No pudimos confirmar tu reserva. Intenta de nuevo en unos minutos.');
        }
    }

    /** Página de confirmación con el código de reserva. */
    public function success(string $slug, string $code)
    {
        $organization = Organization::where('slug', $slug)->firstOrFail();
        $appointment = Appointment::where('codigo_reserva', $code)
            ->where('organizacion_id', $organization->id)
            ->with(['service', 'professional', 'client'])
            ->firstOrFail();

        return Inertia::render('Booking/Success', [
            'organization' => $organization,
            'appointment' => $appointment,
        ]);
    }
}
