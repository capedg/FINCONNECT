<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Organization;
use App\Models\Professional;
use App\Models\User;
use Carbon\Carbon;

/**
 * Salud de cada organización para el superadmin: uso frente a los límites de su plan,
 * última actividad y lo que necesita atención. Todo sale de las tablas existentes.
 *
 * Solo considera organizaciones aprobadas; las pendientes aparecen como una única alerta
 * que lleva a la bandeja de Solicitudes.
 */
class PlatformHealth
{
    private const NEAR = 75;     // % de uso a partir del cual se avisa
    private const LIMIT = 100;   // % de uso que ya alcanzó el límite
    private const DORMANT_DAYS = 30;

    public function build(): array
    {
        $now = Carbon::now();
        $monthStart = $now->copy()->startOfMonth();

        // Las pendientes se atienden en Solicitudes; aquí solo las cuentas ya aprobadas
        $orgs = Organization::aprobadas()->with('plan')->orderBy('nombre')->get();
        $pros = Professional::withoutGlobalScope('tenant')->where('is_active', true)->get(['organizacion_id'])->countBy('organizacion_id');
        $users = User::whereNotNull('organizacion_id')->get(['organizacion_id'])->countBy('organizacion_id');
        $monthAppointments = Appointment::withoutGlobalScope('tenant')
            ->where('created_at', '>=', $monthStart)
            ->where('estado', '!=', 'cancelada')
            ->get(['organizacion_id'])->countBy('organizacion_id');
        $lastActivity = Appointment::withoutGlobalScope('tenant')
            ->selectRaw('organizacion_id, MAX(created_at) as last_at')
            ->groupBy('organizacion_id')
            ->pluck('last_at', 'organizacion_id');

        $rows = $orgs->map(function (Organization $o) use ($pros, $users, $monthAppointments, $lastActivity, $now) {
            $plan = $o->plan;
            $usage = [
                'professionals' => $this->usage($pros[$o->id] ?? 0, $plan?->max_profesionales),
                'users' => $this->usage($users[$o->id] ?? 0, $plan?->max_usuarios),
                'appointments' => $this->usage($monthAppointments[$o->id] ?? 0, $plan?->max_citas_mes),
            ];
            $last = isset($lastActivity[$o->id]) ? Carbon::parse($lastActivity[$o->id]) : null;
            $peak = max(array_map(fn ($u) => $u['pct'] ?? 0, $usage));

            $status = match (true) {
                !$o->is_active => 'inactive',
                ($pros[$o->id] ?? 0) === 0 => 'setup',
                $peak >= self::LIMIT => 'limit',
                $peak >= self::NEAR => 'near',
                !$last || $last->diffInDays($now) > self::DORMANT_DAYS => 'dormant',
                default => 'ok',
            };

            return [
                'id' => $o->id,
                'name' => $o->nombre,
                'slug' => $o->slug,
                'color' => $o->color_primario,
                'plan' => $plan?->nombre,
                'price' => (float) ($plan?->precio_mensual ?? 0),
                'active' => (bool) $o->is_active,
                'isNew' => $o->created_at && $o->created_at->diffInDays($now) <= 14,
                'usage' => $usage,
                'peak' => $peak,
                'lastActivity' => $last?->toIso8601String(),
                'status' => $status,
            ];
        });

        // Orden por urgencia: primero lo que necesita acción
        $priority = ['limit' => 0, 'near' => 1, 'setup' => 2, 'dormant' => 3, 'inactive' => 4, 'ok' => 5];
        $rows = $rows->sortBy([fn ($a, $b) => $priority[$a['status']] <=> $priority[$b['status']], fn ($a, $b) => $b['peak'] <=> $a['peak']])->values();
        $active = $rows->where('active', true);

        return [
            'kpis' => [
                'activeOrgs' => $active->count(),
                'totalOrgs' => $rows->count(),
                'mrr' => (int) round($active->sum('price')),
                'users' => User::count(),
                'appointmentsMonth' => $monthAppointments->sum(),
                'nearLimit' => $rows->whereIn('status', ['limit', 'near'])->count(),
                'dormant' => $rows->where('status', 'dormant')->count(),
            ],
            'organizations' => $rows->all(),
            'attention' => $this->attention($rows),
        ];
    }

    private function usage(int $used, ?int $max): array
    {
        return ['used' => $used, 'max' => $max, 'pct' => $max ? (int) round($used / $max * 100) : null];
    }

    private const GROUP_AFTER = 3; // más avisos del mismo tipo se agrupan en uno solo

    private function attention($rows): array
    {
        $labels = ['professionals' => 'consultores', 'users' => 'usuarios', 'appointments' => 'citas del mes'];
        $items = [];

        // Prestadores esperando aprobación: lo primero que debe atender el superadmin
        $pending = \App\Models\Organization::where('estado_aprobacion', \App\Models\Organization::PENDIENTE)->count();
        if ($pending > 0) {
            $items[] = ['orgId' => null, 'tone' => 'warn', 'action' => 'Revisar solicitudes', 'href' => route('superadmin.requests.index'),
                'text' => $pending === 1 ? '1 prestador espera aprobación para publicar sus servicios' : "{$pending} prestadores esperan aprobación para publicar sus servicios"];
        }

        // Límite del plan: siempre uno por organización, es lo más accionable (subir de plan)
        foreach ($rows->whereIn('status', ['limit', 'near']) as $o) {
            $key = collect($o['usage'])->sortByDesc('pct')->keys()->first();
            $u = $o['usage'][$key];
            $items[] = ['orgId' => $o['id'], 'tone' => $o['status'] === 'limit' ? 'danger' : 'warn', 'action' => 'Revisar plan',
                'text' => "{$o['name']} usa {$u['used']} de {$u['max']} {$labels[$key]} de su plan {$o['plan']}"];
        }

        $groups = [
            'setup' => ['tone' => 'info', 'one' => 'aún no tiene consultores activos: no puede recibir reservas',
                'many' => 'organizaciones aún no tienen consultores activos: no pueden recibir reservas'],
            'dormant' => ['tone' => 'neutral', 'one' => 'no recibe reservas hace más de ' . self::DORMANT_DAYS . ' días',
                'many' => 'organizaciones no reciben reservas hace más de ' . self::DORMANT_DAYS . ' días'],
        ];
        foreach ($groups as $status => $g) {
            $matches = $rows->where('status', $status)->values();
            if ($matches->count() > self::GROUP_AFTER) {
                $items[] = ['orgId' => null, 'tone' => $g['tone'], 'action' => 'Ver organizaciones', 'text' => "{$matches->count()} {$g['many']}"];
                continue;
            }
            foreach ($matches as $o) {
                $items[] = ['orgId' => $o['id'], 'tone' => $g['tone'], 'action' => 'Ver organización', 'text' => "{$o['name']} {$g['one']}"];
            }
        }

        return $items;
    }
}
