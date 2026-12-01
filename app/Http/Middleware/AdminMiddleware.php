<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || !in_array($user->rol, ['superadmin', 'admin'])) {
            if ($user?->rol === 'professional') {
                return redirect()->route('professional.agenda');
            }
            if ($user?->rol === 'client' || $user?->rol === 'user') {
                return redirect()->route('client.appointments');
            }
            return redirect()->route('dashboard')->with('error', 'Acceso restringido a administradores.');
        }

        return $next($request);
    }
}
