<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$roles
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = $request->user();

        if (!$user) {
            return redirect()->route('login');
        }

        // Superadmin always has universal access
        if ($user->rol === 'superadmin') {
            return $next($request);
        }

        // Check if user's role is in the authorized list
        if (in_array($user->rol, $roles)) {
            return $next($request);
        }

        // Default redirects based on role if unauthorized
        if ($user->rol === 'professional') {
            return redirect()->route('professional.agenda')->with('error', 'No tienes permiso para acceder a esa sección.');
        }

        if ($user->rol === 'client' || $user->rol === 'user') {
            return redirect()->route('client.appointments')->with('error', 'No tienes permiso para acceder a esa sección.');
        }

        abort(403, 'Acceso no autorizado.');
    }
}
