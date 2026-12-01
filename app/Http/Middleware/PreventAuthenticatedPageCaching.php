<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * Evita que, tras cerrar sesión, el botón "atrás" muestre páginas privadas:
 * el navegador no guarda copia de las páginas con sesión y el historial de Inertia
 * va cifrado (el logout descarta la clave con Inertia::clearHistory()).
 */
class PreventAuthenticatedPageCaching
{
    public function handle(Request $request, Closure $next): Response
    {
        // El cifrado usa crypto.subtle, que el navegador solo expone en HTTPS o localhost
        if ($this->isSecureContext($request)) {
            Inertia::encryptHistory();
        }

        $response = $next($request);

        if ($request->user()) {
            $response->headers->set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0, private');
            $response->headers->set('Pragma', 'no-cache');
            $response->headers->set('Expires', 'Sat, 01 Jan 2000 00:00:00 GMT');
        }

        return $response;
    }

    private function isSecureContext(Request $request): bool
    {
        return $request->isSecure() || in_array($request->getHost(), ['localhost', '127.0.0.1', '[::1]'], true);
    }
}
