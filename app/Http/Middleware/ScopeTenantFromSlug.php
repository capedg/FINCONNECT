<?php

namespace App\Http\Middleware;

use App\Models\Organization;
use App\Support\Tenant;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * En el portal público /reservar/{slug} todas las consultas quedan limitadas a la
 * organización del slug, sin importar si hay sesión ni de qué organización es el usuario.
 */
class ScopeTenantFromSlug
{
    public function handle(Request $request, Closure $next): Response
    {
        $organization = Organization::where('slug', $request->route('slug'))->aprobadas()->firstOrFail();

        return Tenant::run($organization->id, fn () => $next($request));
    }
}
