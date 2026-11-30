<?php

namespace App\Console\Commands;

use App\Mail\AppointmentReminder;
use App\Models\Appointment;
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Throwable;

/**
 * Envía el recordatorio a los clientes con cita mañana.
 * Cada cita se marca al enviarse, así que correrlo varias veces no duplica correos.
 */
class SendAppointmentReminders extends Command
{
    protected $signature = 'citas:recordatorios {--fecha= : Fecha de las citas a recordar (AAAA-MM-DD); por defecto mañana}';

    protected $description = 'Envía por correo el recordatorio de las citas del día siguiente';

    public function handle(): int
    {
        $date = $this->option('fecha') ? Carbon::parse($this->option('fecha')) : Carbon::tomorrow();

        // Tarea de sistema: recorre todas las organizaciones
        $appointments = Appointment::withoutGlobalScope('tenant')
            ->with(['service', 'professional', 'client'])
            ->where('fecha', $date->toDateString())
            ->whereIn('estado', ['pendiente', 'confirmada', 'reprogramada'])
            ->whereNull('recordatorio_enviado_at')
            ->get();

        $sent = 0;
        foreach ($appointments as $appointment) {
            if (!$appointment->client?->email) {
                continue;
            }
            try {
                Mail::to($appointment->client->email)->send(new AppointmentReminder($appointment));
                $appointment->forceFill(['recordatorio_enviado_at' => now()])->save();
                $sent++;
            } catch (Throwable $e) {
                report($e);
                $this->warn("No se pudo enviar el recordatorio de la cita {$appointment->codigo_reserva}: {$e->getMessage()}");
            }
        }

        $this->info("Recordatorios enviados: {$sent} de {$appointments->count()} citas del {$date->toDateString()}.");

        return self::SUCCESS;
    }
}
