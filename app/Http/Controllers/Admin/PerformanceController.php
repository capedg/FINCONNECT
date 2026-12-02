<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\OrganizationDashboard;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PerformanceController extends Controller
{
    /** Desempeño del equipo en un mes (?mes=AAAA-MM, por defecto el actual). */
    public function index(Request $request, OrganizationDashboard $dashboard)
    {
        $month = $this->resolveMonth($request);
        $orgId = $request->user()->organizacion_id;

        return Inertia::render('Admin/Performance/Index', [
            'month' => $month->format('Y-m'),
            'isCurrentMonth' => $month->equalTo(Carbon::today()->startOfMonth()),
            'performance' => $orgId ? $dashboard->performance($orgId, $month) : ['rows' => [], 'totals' => null],
        ]);
    }

    /** Descarga el desempeño del mes como CSV que Excel abre directo (UTF-8 con BOM y ";" como separador). */
    public function export(Request $request, OrganizationDashboard $dashboard): StreamedResponse
    {
        $month = $this->resolveMonth($request);
        $orgId = $request->user()->organizacion_id;
        abort_unless($orgId, 404);

        $data = $dashboard->performance($orgId, $month);
        $percent = fn ($v) => $v === null ? '' : $v . '%';
        $filename = 'desempeno-equipo-' . $month->format('Y-m') . '.csv';

        return response()->streamDownload(function () use ($data, $percent) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['Consultor', 'Especialidad', 'Estado', 'Citas', 'Realizadas', 'No asistió', 'Canceladas', 'Sin cerrar', 'Asistencia', 'Horas atendidas', 'Ocupación'], ';');

            foreach ($data['rows'] as $r) {
                fputcsv($out, [
                    $r['name'], $r['specialty'], $r['active'] ? 'Activo' : 'Inactivo',
                    $r['total'], $r['done'], $r['noShow'], $r['cancelled'], $r['unclosed'],
                    $percent($r['attendance']), str_replace('.', ',', (string) $r['hoursServed']), $percent($r['occupancy']),
                ], ';');
            }

            $t = $data['totals'];
            fputcsv($out, ['Total del equipo', '', '', $t['total'], $t['done'], $t['noShow'], $t['cancelled'], $t['unclosed'],
                $percent($t['attendance']), str_replace('.', ',', (string) $t['hoursServed']), ''], ';');
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /** Mes pedido en ?mes=AAAA-MM; si falta, es inválido o futuro, se usa el mes actual. */
    private function resolveMonth(Request $request): Carbon
    {
        $current = Carbon::today()->startOfMonth();

        if (preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', (string) $request->query('mes'))) {
            $month = Carbon::createFromFormat('Y-m-d', $request->query('mes') . '-01')->startOfDay();

            return $month->gt($current) ? $current : $month;
        }

        return $current;
    }
}
