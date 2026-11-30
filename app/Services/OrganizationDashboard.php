<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Availability;
use App\Models\AvailabilityBlock;
use App\Models\Professional;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Collection;

/**
 * Datos del dashboard del administrador de una organización, centrados en su equipo.
 * Todo sale de las tablas existentes; el scope de tenant limita las consultas a su organización.
 */
class OrganizationDashboard
{
    private const OPEN_STATES = ['pendiente', 'confirmada', 'reprogramada'];

    public function build(int $orgId): array
    {
        $now = Carbon::now();
        $today = $now->copy()->startOfDay();
        $weekStart = $today->copy()->startOfWeek();
        $weekEnd = $weekStart->copy()->addDays(6);

        $professionals = Professional::where('organizacion_id', $orgId)->where('is_active', true)
            ->orderBy('nombre')->get(['id', 'nombre', 'especialidad', 'user_id', 'email']);
        $ids = $professionals->pluck('id');

        $rules = Availability::whereIn('profesional_id', $ids)->where('is_active', true)->get()->groupBy('profesional_id');
        $blocks = AvailabilityBlock::whereIn('profesional_id', $ids)->where('todo_el_dia', true)
            ->whereBetween('fecha', [$weekStart->toDateString(), $weekEnd->toDateString()])
            ->get()->groupBy('profesional_id');
        $weekAppointments = Appointment::whereIn('profesional_id', $ids)
            ->whereBetween('fecha', [$weekStart->toDateString(), $weekEnd->toDateString()])
            ->where('estado', '!=', 'cancelada')
            ->with('service:id,nombre')
            ->orderBy('fecha')->orderBy('hora_inicio')
            ->get()->groupBy('profesional_id');
        $unclosed = Appointment::whereIn('profesional_id', $ids)
            ->where('fecha', '<', $today->toDateString())
            ->whereIn('estado', self::OPEN_STATES)
            ->get(['profesional_id'])->countBy('profesional_id');

        $team = $professionals->map(fn ($p) => $this->member(
            $p, $rules[$p->id] ?? collect(), $blocks[$p->id] ?? collect(), $weekAppointments[$p->id] ?? collect(),
            $unclosed[$p->id] ?? 0, $now, $weekStart
        ));

        $openMinutes = $team->sum('openMinutes');
        $bookedMinutes = $team->sum('bookedMinutes');

        return [
            'kpis' => [
                'professionals' => $team->count(),
                'occupancy' => $openMinutes ? (int) round($bookedMinutes / $openMinutes * 100) : null,
                'today' => $team->sum('todayCount'),
                'unclosed' => $team->sum('unclosed'),
                'attendance' => $this->attendance($orgId, $today),
                'noSchedule' => $team->where('openMinutes', 0)->count(),
            ],
            'team' => $team->values()->all(),
            'attention' => $this->attention($orgId, $team, $professionals),
            'trend' => $this->trend($orgId, $today),
            'topServices' => $this->topServices($orgId, $today),
        ];
    }

    /** Resumen de un solo consultor para su ficha: estado de hoy, semana, mes y asistencia. */
    public function professionalSummary(Professional $p): array
    {
        $now = Carbon::now();
        $today = $now->copy()->startOfDay();
        $weekStart = $today->copy()->startOfWeek();
        $weekEnd = $weekStart->copy()->addDays(6);

        $rules = Availability::where('profesional_id', $p->id)->where('is_active', true)->get();
        $blocks = AvailabilityBlock::where('profesional_id', $p->id)->where('todo_el_dia', true)
            ->whereBetween('fecha', [$weekStart->toDateString(), $weekEnd->toDateString()])->get();
        $week = Appointment::where('profesional_id', $p->id)
            ->whereBetween('fecha', [$weekStart->toDateString(), $weekEnd->toDateString()])
            ->where('estado', '!=', 'cancelada')
            ->with('service:id,nombre')
            ->orderBy('fecha')->orderBy('hora_inicio')->get();
        $unclosed = Appointment::where('profesional_id', $p->id)
            ->where('fecha', '<', $today->toDateString())
            ->whereIn('estado', self::OPEN_STATES)->count();

        return $this->member($p, $rules, $blocks, $week, $unclosed, $now, $weekStart) + [
            'monthCount' => Appointment::where('profesional_id', $p->id)
                ->whereBetween('fecha', [$today->copy()->startOfMonth()->toDateString(), $today->copy()->endOfMonth()->toDateString()])
                ->where('estado', '!=', 'cancelada')->count(),
            'attendance' => $this->attendance($p->organizacion_id, $today, $p->id),
        ];
    }

    /**
     * Desempeño del mes por consultor: citas por estado, asistencia, horas atendidas y ocupación.
     * Incluye consultores inactivos solo si tuvieron citas ese mes.
     */
    public function performance(int $orgId, Carbon $month): array
    {
        $start = $month->copy()->startOfMonth();
        $end = $month->copy()->endOfMonth();
        $today = Carbon::today();

        $appointments = Appointment::where('organizacion_id', $orgId)
            ->whereBetween('fecha', [$start->toDateString(), $end->toDateString()])
            ->get(['profesional_id', 'fecha', 'hora_inicio', 'hora_fin', 'estado'])
            ->groupBy('profesional_id');

        $professionals = Professional::where('organizacion_id', $orgId)
            ->where(fn ($q) => $q->where('is_active', true)->orWhereIn('id', $appointments->keys()))
            ->orderBy('nombre')->get(['id', 'nombre', 'especialidad', 'is_active']);
        $ids = $professionals->pluck('id');

        $rules = Availability::whereIn('profesional_id', $ids)->where('is_active', true)->get()->groupBy('profesional_id');
        $blocked = AvailabilityBlock::whereIn('profesional_id', $ids)->where('todo_el_dia', true)
            ->whereBetween('fecha', [$start->toDateString(), $end->toDateString()])
            ->get()->groupBy('profesional_id')
            ->map(fn ($b) => $b->map(fn ($x) => $x->fecha->toDateString())->all());

        $rows = $professionals->map(function ($p) use ($appointments, $rules, $blocked, $start, $end, $today) {
            $mine = $appointments[$p->id] ?? collect();
            $byState = $mine->countBy('estado');
            $done = $byState['realizada'] ?? 0;
            $noShow = $byState['no_asistio'] ?? 0;
            $unclosed = $mine->filter(fn ($a) => in_array($a->estado, self::OPEN_STATES, true) && $a->fecha->lt($today))->count();

            $openMinutes = 0;
            $myRules = $rules[$p->id] ?? collect();
            $myBlocked = $blocked[$p->id] ?? [];
            for ($day = $start->copy(); $day->lte($end); $day->addDay()) {
                if (!in_array($day->toDateString(), $myBlocked, true)) {
                    $openMinutes += $myRules->where('dia_semana', $day->dayOfWeek)->sum(fn ($r) => $this->minutesBetween($r->hora_inicio, $r->hora_fin));
                }
            }
            $bookedMinutes = $mine->where('estado', '!=', 'cancelada')->sum(fn ($a) => $this->minutesBetween($a->hora_inicio, $a->hora_fin));

            return [
                'id' => $p->id,
                'name' => $p->nombre,
                'specialty' => $p->especialidad,
                'active' => (bool) $p->is_active,
                'total' => $mine->where('estado', '!=', 'cancelada')->count(),
                'done' => $done,
                'noShow' => $noShow,
                'cancelled' => $byState['cancelada'] ?? 0,
                'unclosed' => $unclosed,
                'attendance' => ($done + $noShow) ? (int) round($done / ($done + $noShow) * 100) : null,
                'hoursServed' => round($mine->where('estado', 'realizada')->sum(fn ($a) => $this->minutesBetween($a->hora_inicio, $a->hora_fin)) / 60, 1),
                'occupancy' => $openMinutes ? (int) min(100, round($bookedMinutes / $openMinutes * 100)) : null,
            ];
        });

        $done = $rows->sum('done');
        $noShow = $rows->sum('noShow');

        return [
            'rows' => $rows->values()->all(),
            'totals' => [
                'total' => $rows->sum('total'),
                'done' => $done,
                'noShow' => $noShow,
                'cancelled' => $rows->sum('cancelled'),
                'unclosed' => $rows->sum('unclosed'),
                'attendance' => ($done + $noShow) ? (int) round($done / ($done + $noShow) * 100) : null,
                'hoursServed' => round($rows->sum('hoursServed'), 1),
            ],
        ];
    }

    private function minutesBetween(string $start, string $end): int
    {
        return (int) Carbon::parse($start)->diffInMinutes(Carbon::parse($end));
    }

    /** Estado de un consultor: qué hace ahora, su próxima cita y su carga de la semana. */
    private function member(Professional $p, Collection $rules, Collection $blocks, Collection $appointments, int $unclosed, Carbon $now, Carbon $weekStart): array
    {
        $blockedDates = $blocks->map(fn ($b) => $b->fecha->toDateString())->all();
        $openMinutes = 0;
        foreach (range(0, 6) as $offset) {
            $day = $weekStart->copy()->addDays($offset);
            if (in_array($day->toDateString(), $blockedDates, true)) {
                continue;
            }
            $openMinutes += $rules->where('dia_semana', $day->dayOfWeek)->sum(fn ($r) => $this->minutesBetween($r->hora_inicio, $r->hora_fin));
        }

        $todayKey = $now->toDateString();
        $nowTime = $now->format('H:i:s');
        $todays = $appointments->filter(fn ($a) => $a->fecha->toDateString() === $todayKey);
        $current = $todays->first(fn ($a) => $a->hora_inicio <= $nowTime && $a->hora_fin > $nowTime && in_array($a->estado, self::OPEN_STATES, true));
        $next = $todays->first(fn ($a) => $a->hora_inicio > $nowTime && in_array($a->estado, self::OPEN_STATES, true));

        $status = match (true) {
            $current !== null => 'in_session',
            in_array($todayKey, $blockedDates, true) => 'blocked',
            $rules->isEmpty() => 'no_schedule',
            $rules->where('dia_semana', $now->dayOfWeek)->isEmpty() => 'off',
            default => 'free',
        };

        return [
            'id' => $p->id,
            'name' => $p->nombre,
            'specialty' => $p->especialidad,
            'status' => $status,
            'current' => $current ? ['service' => $current->service?->nombre, 'end' => substr($current->hora_fin, 0, 5)] : null,
            'next' => $next ? ['service' => $next->service?->nombre, 'start' => substr($next->hora_inicio, 0, 5)] : null,
            'todayCount' => $todays->count(),
            'weekCount' => $appointments->count(),
            'openMinutes' => $openMinutes,
            'bookedMinutes' => $appointments->sum(fn ($a) => $this->minutesBetween($a->hora_inicio, $a->hora_fin)),
            'unclosed' => $unclosed,
        ];
    }

    /** Lo que el admin debe resolver, agrupado por consultor. */
    private function attention(int $orgId, Collection $team, Collection $professionals): array
    {
        $items = [];

        foreach ($team->where('unclosed', '>', 0) as $m) {
            $items[] = ['type' => 'unclosed', 'tone' => 'warn', 'professionalId' => $m['id'],
                'text' => "{$m['name']} tiene {$m['unclosed']} " . ($m['unclosed'] === 1 ? 'cita sin cerrar' : 'citas sin cerrar')];
        }
        foreach ($team->where('openMinutes', 0) as $m) {
            $items[] = ['type' => 'no_schedule', 'tone' => 'danger', 'professionalId' => $m['id'],
                'text' => "{$m['name']} no tiene horas abiertas esta semana"];
        }

        // Usuarios con rol profesional que no están enlazados a ningún perfil de consultor
        $linkedUserIds = $professionals->pluck('user_id')->filter()->all();
        $linkedEmails = $professionals->pluck('email')->filter()->map(fn ($e) => strtolower($e))->all();
        $unlinked = User::where('organizacion_id', $orgId)->where('rol', 'professional')->get(['id', 'nombre', 'email'])
            ->reject(fn ($u) => in_array($u->id, $linkedUserIds) || in_array(strtolower($u->email), $linkedEmails, true));
        foreach ($unlinked as $u) {
            $items[] = ['type' => 'unlinked', 'tone' => 'info', 'userId' => $u->id,
                'text' => "{$u->nombre} tiene rol de consultor pero no está vinculado a un perfil"];
        }

        return $items;
    }

    /** Porcentaje de citas del mes a las que el cliente sí asistió (realizadas frente a no asistió). */
    private function attendance(int $orgId, Carbon $today, ?int $professionalId = null): ?int
    {
        $closed = Appointment::where('organizacion_id', $orgId)
            ->when($professionalId, fn ($q) => $q->where('profesional_id', $professionalId))
            ->whereBetween('fecha', [$today->copy()->startOfMonth()->toDateString(), $today->toDateString()])
            ->whereIn('estado', ['realizada', 'no_asistio'])
            ->get(['estado'])->countBy('estado');
        $total = ($closed['realizada'] ?? 0) + ($closed['no_asistio'] ?? 0);

        return $total ? (int) round(($closed['realizada'] ?? 0) / $total * 100) : null;
    }

    /** Reservas creadas por día en los últimos 30 días (incluye días sin reservas). */
    private function trend(int $orgId, Carbon $today): array
    {
        $from = $today->copy()->subDays(29);
        $counts = Appointment::where('organizacion_id', $orgId)
            ->where('created_at', '>=', $from->copy()->startOfDay())
            ->get(['created_at'])
            ->countBy(fn ($a) => $a->created_at->toDateString());

        return collect(range(0, 29))->map(function ($i) use ($from, $counts) {
            $date = $from->copy()->addDays($i)->toDateString();

            return ['date' => $date, 'count' => $counts[$date] ?? 0];
        })->all();
    }

    /** Servicios con más citas este mes (sin contar canceladas). */
    private function topServices(int $orgId, Carbon $today): array
    {
        return Appointment::where('organizacion_id', $orgId)
            ->whereBetween('fecha', [$today->copy()->startOfMonth()->toDateString(), $today->copy()->endOfMonth()->toDateString()])
            ->where('estado', '!=', 'cancelada')
            ->with('service:id,nombre')
            ->get(['id', 'servicio_id'])
            ->groupBy('servicio_id')
            ->map(fn ($items) => ['name' => $items->first()->service?->nombre ?? 'Servicio eliminado', 'count' => $items->count()])
            ->sortByDesc('count')
            ->take(5)
            ->values()
            ->all();
    }
}
