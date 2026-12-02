<?php

namespace App\Http\Controllers\Professional;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Availability;
use App\Models\AvailabilityBlock;
use App\Models\Organization;
use App\Models\Professional;
use App\Services\BookingService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProfessionalAgendaController extends Controller
{
    public function __construct(protected BookingService $bookingService) {}

    private function professionalFor(Request $request): ?Professional
    {
        $user = $request->user();

        return Professional::where('user_id', $user->id)->first()
            ?? Professional::where('email', $user->email)->first();
    }

    public function index(Request $request)
    {
        $professional = $this->professionalFor($request);

        if (!$professional) {
            return Inertia::render('Professional/Agenda', [
                'professional' => null,
                'todayAppointments' => [],
                'upcomingAppointments' => [],
                'stats' => ['today' => 0, 'week' => 0, 'confirmed' => 0, 'doneThisMonth' => 0],
            ]);
        }

        $today = Carbon::today();
        $mine = fn () => Appointment::where('profesional_id', $professional->id);

        $todayAppointments = $mine()->with(['service', 'client'])
            ->where('fecha', $today->toDateString())
            ->where('estado', '!=', 'cancelada')
            ->orderBy('hora_inicio')
            ->get();

        $upcomingAppointments = $mine()->with(['service', 'client'])
            ->where('fecha', '>', $today->toDateString())
            ->where('estado', '!=', 'cancelada')
            ->orderBy('fecha')
            ->orderBy('hora_inicio')
            ->limit(12)
            ->get();

        $stats = [
            'today' => $todayAppointments->count(),
            'week' => $mine()->whereBetween('fecha', [$today->copy()->startOfWeek()->toDateString(), $today->copy()->endOfWeek()->toDateString()])
                ->where('estado', '!=', 'cancelada')->count(),
            'confirmed' => $mine()->where('fecha', '>=', $today->toDateString())->where('estado', 'confirmada')->count(),
            'doneThisMonth' => $mine()->where('estado', 'realizada')
                ->whereBetween('fecha', [$today->copy()->startOfMonth()->toDateString(), $today->toDateString()])->count(),
        ];

        // Semana actual (lunes a domingo): horas abiertas según las franjas y citas reservadas por día
        $weekStart = $today->copy()->startOfWeek();
        $weekEnd = $weekStart->copy()->addDays(6);
        $rules = Availability::where('profesional_id', $professional->id)->where('is_active', true)->get();
        $fullDayBlocks = AvailabilityBlock::where('profesional_id', $professional->id)->where('todo_el_dia', true)
            ->whereBetween('fecha', [$weekStart->toDateString(), $weekEnd->toDateString()])
            ->get()->map(fn ($b) => $b->fecha->toDateString())->all();
        $bookedByDay = $mine()->whereBetween('fecha', [$weekStart->toDateString(), $weekEnd->toDateString()])
            ->where('estado', '!=', 'cancelada')->get(['fecha'])
            ->countBy(fn ($a) => $a->fecha->toDateString());

        $week = collect(range(0, 6))->map(function ($offset) use ($weekStart, $rules, $fullDayBlocks, $bookedByDay) {
            $day = $weekStart->copy()->addDays($offset);
            $date = $day->toDateString();
            $blocked = in_array($date, $fullDayBlocks, true);
            $openMinutes = $blocked ? 0 : $rules->where('dia_semana', $day->dayOfWeek)
                ->sum(fn ($r) => Carbon::parse($r->hora_inicio)->diffInMinutes(Carbon::parse($r->hora_fin)));

            return ['date' => $date, 'openMinutes' => (int) $openMinutes, 'booked' => $bookedByDay[$date] ?? 0, 'blocked' => $blocked];
        });

        $recentAppointments = $mine()->with(['service', 'client'])
            ->where(fn ($q) => $q->where('fecha', '<', $today->toDateString())->orWhereIn('estado', ['realizada', 'no_asistio']))
            ->where('estado', '!=', 'cancelada')
            ->orderByDesc('fecha')->orderByDesc('hora_inicio')
            ->limit(5)
            ->get();

        $organization = Organization::find($professional->organizacion_id);

        return Inertia::render('Professional/Agenda', [
            'professional' => $professional,
            'todayAppointments' => $todayAppointments,
            'upcomingAppointments' => $upcomingAppointments,
            'stats' => $stats,
            'week' => $week,
            'recentAppointments' => $recentAppointments,
            'bookingUrl' => $organization?->slug ? route('booking.show', $organization->slug) : null,
        ]);
    }

    /** El profesional cierra sus propias citas: solo "realizada" o "no asistió", y no antes de que ocurran. */
    public function updateStatus(Request $request, Appointment $appointment)
    {
        $professional = $this->professionalFor($request);
        abort_unless($professional && $appointment->profesional_id === $professional->id, 403, 'Esta cita no es tuya.');

        $validated = $request->validate(['estado' => 'required|in:realizada,no_asistio']);

        if ($appointment->fecha->isAfter(Carbon::today())) {
            return back()->with('error', 'Solo puedes cerrar citas de hoy o de días anteriores.');
        }

        $this->bookingService->updateStatus($appointment, $validated['estado'], $request->user());

        return back()->with('success', $validated['estado'] === 'realizada' ? 'Cita marcada como realizada.' : 'Cita marcada como no asistida.');
    }

    public function myAvailability(Request $request)
    {
        $user = $request->user();
        $professional = Professional::where('user_id', $user->id)->first()
            ?? Professional::where('email', $user->email)->first();

        if (!$professional) {
            return redirect()->route('professional.agenda')->with('error', 'Perfil profesional no vinculado.');
        }

        $availabilities = Availability::where('profesional_id', $professional->id)
            ->orderBy('dia_semana')
            ->get();

        $blocks = AvailabilityBlock::where('profesional_id', $professional->id)
            ->where('fecha', '>=', now()->toDateString())
            ->orderBy('fecha')
            ->get();

        return Inertia::render('Professional/MyAvailability', [
            'professional' => $professional,
            'availabilities' => $availabilities,
            'blocks' => $blocks,
        ]);
    }
}
