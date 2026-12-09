<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Client;
use App\Services\BookingService;
use Exception;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClientAppointmentController extends Controller
{
    public function __construct(protected BookingService $bookingService) {}

    public function index(Request $request)
    {
        $user = $request->user();
        $client = Client::where('user_id', $user->id)->first()
            ?? Client::where('email', $user->email)->first();

        $appointments = [];
        if ($client) {
            $appointments = Appointment::with(['service', 'professional', 'organization'])
                ->where('cliente_id', $client->id)
                ->latest('fecha')
                ->latest('hora_inicio')
                ->get();
        }

        return Inertia::render('Client/MyAppointments', [
            'appointments' => $appointments,
            'client' => $client,
        ]);
    }

    public function cancel(Request $request, Appointment $appointment)
    {
        $user = $request->user();
        $client = Client::where('user_id', $user->id)->first()
            ?? Client::where('email', $user->email)->first();

        if (!$client || $appointment->cliente_id !== $client->id) {
            abort(403, 'No autorizado para cancelar esta cita.');
        }

        $validated = $request->validate([
            'motivo' => 'nullable|string|max:255',
        ]);

        try {
            $this->bookingService->cancelAppointment(
                $appointment,
                $user,
                $validated['motivo'] ?? 'Cancelada por el cliente'
            );
            return back()->with('success', 'Cita cancelada exitosamente.');
        } catch (Exception $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
