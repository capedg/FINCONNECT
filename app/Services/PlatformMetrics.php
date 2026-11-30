<?php

namespace App\Services;

use App\Models\Organization;
use App\Models\Plan;
use Carbon\Carbon;
use Carbon\CarbonPeriod;

/**
 * Métricas del superadmin ESTIMADAS a partir de las organizaciones existentes:
 * no hay registro de pagos, así que el ingreso de un mes es el precio mensual del plan
 * actual de cada organización activa ese mes. Una organización inactiva se cuenta hasta
 * su updated_at (aproximación de la fecha de baja).
 *
 * Solo cuentan las organizaciones aprobadas: una cuenta pendiente o rechazada no paga.
 */
class PlatformMetrics
{
    private const MONTHS_SHOWN = 12;

    public function build(): array
    {
        $plans = Plan::orderBy('precio_mensual')->get(['id', 'nombre', 'slug', 'precio_mensual']);
        // Las cuentas pendientes o rechazadas no pagan: no cuentan en ingresos ni en organizaciones activas
        $orgs = Organization::aprobadas()->get(['id', 'plan_id', 'is_active', 'created_at', 'updated_at']);
        $planById = $plans->keyBy('id');
        $now = Carbon::now();

        $first = $orgs->min('created_at');
        $start = ($first ? Carbon::parse($first) : $now)->copy()->startOfMonth();

        $months = [];
        foreach (CarbonPeriod::create($start, '1 month', $now->copy()->startOfMonth()) as $month) {
            $monthStart = $month->copy()->startOfMonth();
            $monthEnd = $month->copy()->endOfMonth();
            $row = ['key' => $monthStart->format('Y-m'), 'year' => $monthStart->year, 'nuevas' => 0, 'ingresos' => 0];

            foreach ($plans as $plan) {
                $row["nuevas_{$plan->slug}"] = 0;
                $row["ingresos_{$plan->slug}"] = 0;
            }

            foreach ($orgs as $org) {
                $plan = $planById->get($org->plan_id);
                if (! $plan) {
                    continue;
                }

                if ($org->created_at->between($monthStart, $monthEnd)) {
                    $row['nuevas']++;
                    $row["nuevas_{$plan->slug}"]++;
                }

                $activeUntil = $org->is_active ? $now : $org->updated_at;
                if ($org->created_at->lte($monthEnd) && $activeUntil->gte($monthStart)) {
                    $row["ingresos_{$plan->slug}"] += (float) $plan->precio_mensual;
                    $row['ingresos'] += (float) $plan->precio_mensual;
                }
            }

            $months[] = $row;
        }

        $activeOrgs = $orgs->where('is_active', true);

        return [
            'plans' => $plans->map(fn ($p) => [
                'slug' => $p->slug,
                'nombre' => $p->nombre,
                'precio' => (float) $p->precio_mensual,
                'activas' => $activeOrgs->where('plan_id', $p->id)->count(),
            ])->values(),
            'monthly' => array_slice($months, -self::MONTHS_SHOWN),
            'yearly' => $this->groupByYear($months, $plans->pluck('slug')->all()),
            'mrr' => $activeOrgs->sum(fn ($o) => (float) ($planById->get($o->plan_id)?->precio_mensual ?? 0)),
            'activeOrganizations' => $activeOrgs->count(),
        ];
    }

    private function groupByYear(array $months, array $slugs): array
    {
        $years = [];
        foreach ($months as $m) {
            $y = $m['year'];
            $years[$y] ??= array_merge(
                ['key' => (string) $y, 'year' => $y, 'meses' => 0, 'nuevas' => 0, 'ingresos' => 0],
                ...array_map(fn ($s) => ["nuevas_$s" => 0, "ingresos_$s" => 0], $slugs)
            );
            $years[$y]['meses']++;
            foreach ($m as $k => $v) {
                if ($k !== 'key' && $k !== 'year') {
                    $years[$y][$k] += $v;
                }
            }
        }

        return array_values($years);
    }
}
