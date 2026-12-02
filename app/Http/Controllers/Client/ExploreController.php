<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use Inertia\Inertia;

/** Directorio para el cliente: dónde agendar. Solo prestadores aprobados, activos y con algo que ofrecer. */
class ExploreController extends Controller
{
    public function index()
    {
        $organizations = Organization::where('is_active', true)
            ->aprobadas()
            ->whereHas('services', fn ($q) => $q->withoutGlobalScopes()->where('is_active', true))
            ->with(['services' => fn ($q) => $q->withoutGlobalScopes()->where('is_active', true)
                ->orderBy('precio')->select('id', 'organizacion_id', 'nombre', 'duracion_minutos', 'precio', 'modalidad')])
            ->withCount(['professionals' => fn ($q) => $q->withoutGlobalScopes()->where('is_active', true)])
            ->orderBy('nombre')
            ->limit(200)
            ->get(['id', 'nombre', 'slug', 'tipo', 'ciudad', 'sector', 'descripcion', 'color_primario']);

        return Inertia::render('Client/Explore', [
            'organizations' => $organizations->map(fn (Organization $o) => [
                'id' => $o->id,
                'nombre' => $o->nombre,
                'slug' => $o->slug,
                'tipo' => $o->tipo,
                'ciudad' => $o->ciudad,
                'sector' => $o->sector,
                'descripcion' => $o->descripcion,
                'color' => $o->color_primario,
                'consultores' => $o->professionals_count,
                'servicios' => $o->services->map->only(['id', 'nombre', 'duracion_minutos', 'precio', 'modalidad'])->values(),
            ]),
        ]);
    }
}
