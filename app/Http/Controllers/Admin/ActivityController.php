<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\AppointmentHistory;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

/** Historial de auditoría: quién hizo qué sobre citas, consultores, usuarios y servicios. */
class ActivityController extends Controller
{
    private const LIMIT = 200;

    public function index(Request $request)
    {
        $validated = $request->validate([
            'tipo' => 'nullable|in:todo,citas,equipo',
            'dias' => 'nullable|in:7,30,90',
        ]);
        $tipo = $validated['tipo'] ?? 'todo';
        $dias = (int) ($validated['dias'] ?? 30);
        $since = Carbon::today()->subDays($dias - 1);

        $entries = collect();

        // Ambos modelos usan el scope de organización, así el admin solo ve lo suyo
        if ($tipo !== 'equipo') {
            $entries = $entries->concat(
                AppointmentHistory::with(['user:id,nombre,rol', 'appointment:id,codigo_reserva'])
                    ->where('created_at', '>=', $since)
                    ->latest()->limit(self::LIMIT)->get()
                    ->map(fn ($h) => [
                        'id' => 'c' . $h->id,
                        'area' => 'cita',
                        'accion' => $h->accion,
                        'descripcion' => $h->descripcion,
                        'referencia' => $h->appointment?->codigo_reserva,
                        'actor' => $h->user?->nombre,
                        'actorRol' => $h->user?->rol,
                        'fecha' => $h->created_at->toIso8601String(),
                    ])
            );
        }

        if ($tipo !== 'citas') {
            $entries = $entries->concat(
                ActivityLog::with('user:id,nombre,rol')
                    ->where('created_at', '>=', $since)
                    ->latest()->limit(self::LIMIT)->get()
                    ->map(fn ($a) => [
                        'id' => 'a' . $a->id,
                        'area' => $a->entidad,
                        'accion' => $a->accion,
                        'descripcion' => $a->descripcion,
                        'referencia' => null,
                        'actor' => $a->user?->nombre,
                        'actorRol' => $a->user?->rol,
                        'fecha' => $a->created_at->toIso8601String(),
                    ])
            );
        }

        return Inertia::render('Admin/Activity/Index', [
            'entries' => $entries->sortByDesc('fecha')->take(self::LIMIT)->values(),
            'filters' => ['tipo' => $tipo, 'dias' => $dias],
            'limit' => self::LIMIT,
        ]);
    }
}
