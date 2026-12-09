<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Mail\ProviderStatusMail;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Throwable;

/** Solicitudes de prestadores: el superadmin aprueba o rechaza antes de que se publiquen. */
class ProviderRequestController extends Controller
{
    public function index(Request $request)
    {
        $estado = in_array($request->query('estado'), [Organization::PENDIENTE, Organization::APROBADA, Organization::RECHAZADA], true)
            ? $request->query('estado')
            : Organization::PENDIENTE;

        $requests = Organization::with('plan:id,nombre,precio_mensual')
            ->withCount([
                'services' => fn ($q) => $q->withoutGlobalScopes(),
                'professionals' => fn ($q) => $q->withoutGlobalScopes(),
            ])
            ->where('estado_aprobacion', $estado)
            // Solo las que llegaron por el registro propio tienen tipo y documento; las demás las creó el superadmin
            ->when($estado !== Organization::PENDIENTE, fn ($q) => $q->whereNotNull('documento'))
            ->orderBy($estado === Organization::PENDIENTE ? 'created_at' : 'aprobada_at', $estado === Organization::PENDIENTE ? 'asc' : 'desc')
            ->limit(100)
            ->get();

        $owners = User::whereIn('organizacion_id', $requests->pluck('id'))->where('rol', 'admin')
            ->orderBy('id')->get(['id', 'organizacion_id', 'nombre', 'email', 'email_verified_at'])
            ->unique('organizacion_id')->keyBy('organizacion_id');

        return Inertia::render('SuperAdmin/Requests/Index', [
            'estado' => $estado,
            'counts' => [
                Organization::PENDIENTE => Organization::where('estado_aprobacion', Organization::PENDIENTE)->count(),
                Organization::APROBADA => Organization::where('estado_aprobacion', Organization::APROBADA)->whereNotNull('documento')->count(),
                Organization::RECHAZADA => Organization::where('estado_aprobacion', Organization::RECHAZADA)->count(),
            ],
            'requests' => $requests->map(fn (Organization $o) => [
                'id' => $o->id,
                'nombre' => $o->nombre,
                'slug' => $o->slug,
                'tipo' => $o->tipo,
                'documento' => $o->documento,
                'email' => $o->email,
                'telefono' => $o->telefono,
                'ciudad' => $o->ciudad,
                'direccion' => $o->direccion,
                'sector' => $o->sector,
                'tamano_equipo' => $o->tamano_equipo,
                'descripcion' => $o->descripcion,
                'plan' => $o->plan ? ['nombre' => $o->plan->nombre, 'precio' => $o->plan->precio_mensual] : null,
                'servicios' => $o->services_count,
                'profesionales' => $o->professionals_count,
                'motivo_rechazo' => $o->motivo_rechazo,
                'creada' => $o->created_at?->toIso8601String(),
                'revisada' => $o->aprobada_at?->toIso8601String(),
                'responsable' => ($u = $owners->get($o->id)) ? [
                    'nombre' => $u->nombre, 'email' => $u->email, 'verificado' => (bool) $u->email_verified_at,
                ] : null,
            ]),
        ]);
    }

    public function approve(Request $request, Organization $organization): RedirectResponse
    {
        $organization->estado_aprobacion = Organization::APROBADA;
        $organization->motivo_rechazo = null;
        $organization->aprobada_at = now();
        $organization->aprobada_por = $request->user()->id;
        $organization->save();

        ActivityLog::record('aprobado', 'organizacion', $organization, "Aprobó la solicitud de {$organization->nombre}");
        $this->notify($organization, ProviderStatusMail::APROBADA);

        return back()->with('success', "{$organization->nombre} quedó publicada y ya puede recibir reservas.");
    }

    public function reject(Request $request, Organization $organization): RedirectResponse
    {
        $validated = $request->validate([
            'motivo' => ['required', 'string', 'min:10', 'max:1000'],
        ], [
            'motivo.required' => 'Escribe el motivo: el prestador lo recibirá por correo.',
            'motivo.min' => 'Explica el motivo con un poco más de detalle (mínimo 10 caracteres).',
        ]);

        $organization->estado_aprobacion = Organization::RECHAZADA;
        $organization->motivo_rechazo = $validated['motivo'];
        $organization->aprobada_at = now();
        $organization->aprobada_por = $request->user()->id;
        $organization->save();

        ActivityLog::record('rechazado', 'organizacion', $organization, "Rechazó la solicitud de {$organization->nombre}");
        $this->notify($organization, ProviderStatusMail::RECHAZADA);

        return back()->with('success', "Se rechazó la solicitud de {$organization->nombre} y se le envió el motivo.");
    }

    /** Un fallo del correo nunca deshace la decisión ya guardada. */
    private function notify(Organization $organization, string $status): void
    {
        $owner = User::where('organizacion_id', $organization->id)->where('rol', 'admin')->orderBy('id')->first();
        $to = $owner?->email ?? $organization->email;
        if (! $to) {
            return;
        }

        try {
            Mail::to($to)->send(new ProviderStatusMail($organization, $status, $owner?->nombre ?? $organization->nombre));
        } catch (Throwable $e) {
            report($e);
        }
    }
}
