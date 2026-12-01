<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $organization = $user?->organization;

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'nombre' => $user->nombre,
                    'email' => $user->email,
                    'rol' => $user->rol,
                    'telefono' => $user->telefono,
                    'fecha_nacimiento' => $user->fecha_nacimiento,
                    'organizacion_id' => $user->organizacion_id,
                    // Un admin que también atiende citas (consultor independiente) ve su agenda en el menú
                    'es_profesional' => $user->rol === 'admin'
                        && \App\Models\Professional::withoutGlobalScopes()->where('user_id', $user->id)->exists(),
                ] : null,
                'organization' => $organization ? [
                    'id' => $organization->id,
                    'nombre' => $organization->nombre,
                    'slug' => $organization->slug,
                    'color_primario' => $organization->color_primario,
                    'logo' => $organization->logo,
                    'tipo' => $organization->tipo,
                    'estado_aprobacion' => $organization->estado_aprobacion,
                    'motivo_rechazo' => $organization->motivo_rechazo,
                    'plan' => $organization->plan ? [
                        'nombre' => $organization->plan->nombre,
                        'slug' => $organization->plan->slug,
                    ] : null,
                ] : null,
            ],
            'pendingRequests' => $user?->rol === 'superadmin'
                ? fn () => \App\Models\Organization::where('estado_aprobacion', \App\Models\Organization::PENDIENTE)->count()
                : 0,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'message' => fn () => $request->session()->get('message'),
            ],
        ];
    }
}
