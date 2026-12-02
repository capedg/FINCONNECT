<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Client;
use App\Models\Professional;
use App\Models\Service;
use App\Services\BookingService;
use App\Services\PlanLimitService;
use Carbon\Carbon;
use Exception;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AppointmentController extends Controller
{
    public function __construct(
        protected BookingService $bookingService,
        protected PlanLimitService $planLimitService
    ) {}

    public function index(Request $request)
    {
        $query = Appointment::with(['service', 'professional', 'client', 'histories.user'])
            ->latest('fecha')
            ->latest('hora_inicio');

        if ($request->estado === 'sin_cerrar') {
            // Citas que ya pasaron y siguen sin estado final
            $query->where('fecha', '<', Carbon::today()->toDateString())
                ->whereIn('estado', ['pendiente', 'confirmada', 'reprogramada']);
        } elseif ($request->filled('estado') && $request->estado !== 'all') {
            $query->where('estado', $request->estado);
        }

        if ($request->filled('profesional_id') && $request->profesional_id !== 'all') {
            $query->where('profesional_id', $request->profesional_id);
        }

        if ($request->filled('fecha')) {
            $query->where('fecha', $request->fecha);
        }

        if ($request->filled('search')) {
            // Se escapan los comodines de LIKE para que % o _ se busquen como texto
            $s = addcslashes(mb_substr((string) $request->search, 0, 100), '%_\\');
            $query->where(function ($q) use ($s) {
                $q->where('codigo_reserva', 'like', "%{$s}%")
                  ->orWhereHas('client', function ($cq) use ($s) {
                      $cq->where('nombre', 'like', "%{$s}%")->orWhere('email', 'like', "%{$s}%");
                  });
            });
        }

        $appointments = $query->paginate(15)->withQueryString();

        $professionals = Professional::where('is_active', true)->get(['id', 'nombre']);
        $services = Service::where('is_active', true)->get(['id', 'nombre', 'duracion_minutos', 'precio']);
        $clients = Client::orderBy('nombre')->get(['id', 'nombre', 'email', 'telefono']);

        return Inertia::render('Admin/Appointments/Index', [
            'appointments' => $appointments,
            'professionals' => $professionals,
            'services' => $services,
            'clients' => $clients,
            'filters' => $request->only(['estado', 'profesional_id', 'fecha', 'search']),
        ]);
    }

    /**
     * Calendario del equipo. La página se pinta con Inertia; FullCalendar pide las citas del rango
     * visible a esta misma ruta como JSON (?start=&end=&profesional_id=).
     */
    public function calendar(Request $request)
    {
        if ($request->expectsJson() && !$request->header('X-Inertia')) {
            $request->validate(['start' => 'required|date', 'end' => 'required|date|after:start']);

            $appointments = Appointment::with(['service:id,nombre,duracion_minutos', 'professional:id,nombre', 'client:id,nombre,email,telefono'])
                ->whereBetween('fecha', [Carbon::parse($request->start)->toDateString(), Carbon::parse($request->end)->toDateString()])
                ->where('estado', '!=', 'cancelada')
                ->when($request->filled('profesional_id') && $request->profesional_id !== 'all', fn ($q) => $q->where('profesional_id', $request->profesional_id))
                ->get();

            return response()->json($appointments->map(fn ($a) => [
                'id' => $a->id,
                'title' => $a->service?->nombre,
                'start' => $a->fecha->toDateString() . 'T' . substr($a->hora_inicio, 0, 5),
                'end' => $a->fecha->toDateString() . 'T' . substr($a->hora_fin, 0, 5),
                'extendedProps' => [
                    'code' => $a->codigo_reserva,
                    'estado' => $a->estado,
                    'modalidad' => $a->modalidad,
                    'location' => $a->ubicacion_o_enlace,
                    'professionalId' => $a->profesional_id,
                    'professional' => $a->professional?->nombre,
                    'client' => $a->client?->nombre,
                    'clientEmail' => $a->client?->email,
                    'clientPhone' => $a->client?->telefono,
                ],
            ]));
        }

        return Inertia::render('Admin/Appointments/Calendar', [
            'professionals' => Professional::where('is_active', true)->orderBy('nombre')->get(['id', 'nombre']),
        ]);
    }

    public function store(Request $request)
    {
        $authUser = $request->user();
        $targetOrg = $authUser->organization;

        if ($targetOrg && !$this->planLimitService->canBookAppointment($targetOrg)) {
            return back()->with('error', 'Límite de citas mensuales alcanzado para el plan de la organización.');
        }

        $validated = $request->validate([
            'profesional_id' => 'required|exists:profesionales,id',
            'servicio_id' => 'required|exists:servicios,id',
            'cliente_id' => 'nullable|exists:clientes,id',
            'cliente_nombre' => 'required_without:cliente_id|nullable|string|max:255',
            'cliente_email' => 'required_without:cliente_id|nullable|email|max:255',
            'cliente_telefono' => 'nullable|string|max:50',
            'fecha' => 'required|date|after_or_equal:today',
            'hora_inicio' => 'required',
            'modalidad' => 'required|in:presencial,virtual',
            'ubicacion_o_enlace' => 'nullable|string|max:255',
            'notas_internas' => 'nullable|string',
        ]);

        $bookingData = [
            'profesional_id' => $validated['profesional_id'],
            'servicio_id' => $validated['servicio_id'],
            'fecha' => $validated['fecha'],
            'hora_inicio' => $validated['hora_inicio'],
            'modalidad' => $validated['modalidad'],
            'ubicacion_o_enlace' => $validated['ubicacion_o_enlace'] ?? null,
            'notas_internas' => $validated['notas_internas'] ?? null,
            'estado' => 'confirmada',
        ];

        if (!empty($validated['cliente_id'])) {
            $bookingData['cliente_id'] = $validated['cliente_id'];
        } else {
            $bookingData['cliente'] = [
                'nombre' => $validated['cliente_nombre'],
                'email' => $validated['cliente_email'],
                'telefono' => $validated['cliente_telefono'] ?? null,
            ];
        }

        try {
            $this->bookingService->bookAppointment($bookingData, $authUser);
            return back()->with('success', 'Cita agendada exitosamente.');
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function reschedule(Request $request, Appointment $appointment)
    {
        $validated = $request->validate([
            'fecha' => 'required|date|after_or_equal:today',
            'hora_inicio' => 'required',
            'motivo' => 'nullable|string|max:255',
        ]);

        try {
            $this->bookingService->rescheduleAppointment(
                $appointment,
                $validated['fecha'],
                $validated['hora_inicio'],
                $request->user(),
                $validated['motivo'] ?? null
            );
            return back()->with('success', 'Cita reprogramada exitosamente.');
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function cancel(Request $request, Appointment $appointment)
    {
        $validated = $request->validate([
            'motivo' => 'nullable|string|max:255',
        ]);

        try {
            $this->bookingService->cancelAppointment(
                $appointment,
                $request->user(),
                $validated['motivo'] ?? 'Cancelada por el administrador'
            );
            return back()->with('success', 'Cita cancelada y horario liberado.');
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function updateStatus(Request $request, Appointment $appointment)
    {
        $validated = $request->validate([
            'estado' => 'required|in:pendiente,confirmada,realizada,no_asistio,cancelada',
            'notas_internas' => 'nullable|string',
        ]);

        try {
            $this->bookingService->updateStatus(
                $appointment,
                $validated['estado'],
                $request->user(),
                $validated['notas_internas'] ?? null
            );
            return back()->with('success', 'Estado de la cita actualizado.');
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
