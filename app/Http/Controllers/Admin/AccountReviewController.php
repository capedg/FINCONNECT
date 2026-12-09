<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\ProviderStatusMail;
use App\Models\ActivityLog;
use App\Models\Organization;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Throwable;

/** Una cuenta rechazada corrige lo indicado y vuelve a la bandeja de solicitudes del superadmin. */
class AccountReviewController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $organization = $request->user()->organization;
        abort_unless($organization && $request->user()->rol === 'admin', 403);

        if ($organization->estado_aprobacion !== Organization::RECHAZADA) {
            return back()->with('error', 'Tu cuenta no tiene una solicitud rechazada pendiente de corregir.');
        }

        // El motivo anterior se conserva en la auditoría; la cuenta vuelve a revisión sin él
        ActivityLog::record('actualizado', 'organizacion', $organization, "Solicitó una nueva revisión (motivo anterior: {$organization->motivo_rechazo})");

        $organization->estado_aprobacion = Organization::PENDIENTE;
        $organization->motivo_rechazo = null;
        $organization->aprobada_at = null;
        $organization->aprobada_por = null;
        $organization->save();

        try {
            Mail::to($request->user()->email)->send(new ProviderStatusMail($organization, ProviderStatusMail::RECIBIDA, $request->user()->nombre));
        } catch (Throwable $e) {
            report($e);
        }

        return back()->with('success', 'Enviamos tu cuenta a revisión de nuevo. Te avisaremos por correo.');
    }
}
