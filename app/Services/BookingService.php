<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\AppointmentHistory;
use App\Models\Availability;
use App\Models\AvailabilityBlock;
use App\Models\Client;
use App\Models\Professional;
use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

/**
 * Motor de reservas: cálculo de horarios libres y operaciones sobre citas.
 *
 * Todas las escrituras (reservar, reprogramar, cancelar, cambiar estado) se hacen dentro de una
 * transacción y registran el cambio en historial_citas. Reservar y reprogramar bloquean la fila del
 * profesional (SELECT … FOR UPDATE) y vuelven a comprobar el horario antes de guardar: así dos
 * personas que eligen el mismo turno al mismo tiempo nunca obtienen ambas la cita.
 */
class BookingService
{
    /**
     * Turnos libres de un profesional para un servicio en una fecha.
     *
     * Parte del horario semanal del día (disponibilidades), descarta el día si tiene un bloqueo de
     * día completo, y en cada franja genera turnos de la duración del servicio avanzando según
     * intervalo_minutos. Un turno se descarta si ya pasó, si cae en un bloqueo parcial o si se cruza
     * con una cita activa (pendiente, confirmada o reprogramada).
     *
     * @param  string  $date  Fecha en formato AAAA-MM-DD.
     * @return array<int, string>  Horas de inicio disponibles en formato HH:MM, en orden.
     */
    public function getAvailableSlots(Professional $professional, Service $service, string $date): array
    {
        $targetDate = Carbon::parse($date);
        $dayOfWeek = $targetDate->dayOfWeek; // 0=Sunday, 1=Monday, ..., 6=Saturday

        // Check if entire day is blocked
        $fullDayBlock = AvailabilityBlock::where('profesional_id', $professional->id)
            ->where('fecha', $date)
            ->where('todo_el_dia', true)
            ->exists();

        if ($fullDayBlock) {
            return [];
        }

        // Get weekly availability for this day of week
        $availabilities = Availability::where('profesional_id', $professional->id)
            ->where('dia_semana', $dayOfWeek)
            ->where('is_active', true)
            ->get();

        if ($availabilities->isEmpty()) {
            return [];
        }

        // Get partial day blocks for this date
        $partialBlocks = AvailabilityBlock::where('profesional_id', $professional->id)
            ->where('fecha', $date)
            ->where('todo_el_dia', false)
            ->get();

        // Get existing active appointments for this date
        $existingAppointments = Appointment::where('profesional_id', $professional->id)
            ->where('fecha', $date)
            ->whereIn('estado', ['pendiente', 'confirmada', 'reprogramada'])
            ->get();

        $slots = [];
        $serviceDuration = $service->duracion_minutos ?: 60;
        $now = Carbon::now();

        foreach ($availabilities as $avail) {
            $slotStart = Carbon::parse($date . ' ' . $avail->hora_inicio);
            $shiftEnd = Carbon::parse($date . ' ' . $avail->hora_fin);
            $stepMinutes = $avail->intervalo_minutos ?: $serviceDuration;

            while ($slotStart->copy()->addMinutes($serviceDuration)->lte($shiftEnd)) {
                $slotEnd = $slotStart->copy()->addMinutes($serviceDuration);

                // Slot must be in the future if date is today
                if ($targetDate->isToday() && $slotStart->lte($now)) {
                    $slotStart->addMinutes($stepMinutes);
                    continue;
                }

                $startTimeStr = $slotStart->format('H:i:s');
                $endTimeStr = $slotEnd->format('H:i:s');

                // Check conflict with partial blocks
                $isBlocked = $partialBlocks->contains(function ($block) use ($startTimeStr, $endTimeStr) {
                    return !($endTimeStr <= $block->hora_inicio || $startTimeStr >= $block->hora_fin);
                });

                // Check conflict with existing appointments
                $isBooked = $existingAppointments->contains(function ($appt) use ($startTimeStr, $endTimeStr) {
                    return !($endTimeStr <= $appt->hora_inicio || $startTimeStr >= $appt->hora_fin);
                });

                if (!$isBlocked && !$isBooked) {
                    $slots[] = [
                        'start_time' => $slotStart->format('H:i'),
                        'end_time' => $slotEnd->format('H:i'),
                        'label' => $slotStart->format('h:i A') . ' - ' . $slotEnd->format('h:i A'),
                    ];
                }

                $slotStart->addMinutes($stepMinutes);
            }
        }

        return $slots;
    }

    /**
     * ¿Está libre el rango [inicio, fin) para el profesional en esa fecha?
     *
     * Dos rangos se cruzan si inicio_existente < fin_nuevo y fin_existente > inicio_nuevo. Considera
     * citas activas y bloqueos de disponibilidad. Debe llamarse dentro de la transacción de la
     * escritura para que el resultado siga siendo válido al guardar.
     *
     * @param  int|null  $ignoreAppointmentId  Cita a excluir (al reprogramar, la propia cita).
     */
    public function isSlotAvailable(int $professionalId, string $date, string $startTime, string $endTime, ?int $ignoreAppointmentId = null): bool
    {
        $query = Appointment::where('profesional_id', $professionalId)
            ->where('fecha', $date)
            ->whereIn('estado', ['pendiente', 'confirmada', 'reprogramada'])
            ->where(function ($q) use ($startTime, $endTime) {
                $q->where('hora_inicio', '<', $endTime)
                  ->where('hora_fin', '>', $startTime);
            });

        if ($ignoreAppointmentId) {
            $query->where('id', '!=', $ignoreAppointmentId);
        }

        $hasAppointmentConflict = $query->exists();

        if ($hasAppointmentConflict) {
            return false;
        }

        // Check blocks
        $hasBlockConflict = AvailabilityBlock::where('profesional_id', $professionalId)
            ->where('fecha', $date)
            ->where(function ($q) use ($startTime, $endTime) {
                $q->where('todo_el_dia', true)
                  ->orWhere(function ($sub) use ($startTime, $endTime) {
                      $sub->where('hora_inicio', '<', $endTime)
                          ->where('hora_fin', '>', $startTime);
                  });
            })
            ->exists();

        return !$hasBlockConflict;
    }

    /**
     * Crea una cita confirmada evitando la doble reserva.
     *
     * @param  array{profesional_id:int, servicio_id:int, fecha:string, hora_inicio:string,
     *               cliente_id?:int, cliente?:array{nombre:string, email:string, telefono?:string},
     *               modalidad?:string, estado?:string, ubicacion_o_enlace?:string,
     *               notas_cliente?:string, notas_internas?:string}  $data
     *         Si no se envía cliente_id, el cliente se busca o se crea por su correo dentro de la organización.
     * @param  User|null  $actor  Usuario que reserva (null = portal público); queda en el historial.
     * @return Appointment  La cita creada, con código de reserva CONS-XXXXXX.
     *
     * @throws \InvalidArgumentException  Si el horario ya no está libre o faltan los datos del cliente.
     */
    public function bookAppointment(array $data, ?User $actor = null): Appointment
    {
        return DB::transaction(function () use ($data, $actor) {
            $professional = Professional::findOrFail($data['profesional_id']);
            $service = Service::findOrFail($data['servicio_id']);

            $date = $data['fecha'];
            $startTime = Carbon::parse($data['hora_inicio'])->format('H:i:s');
            $duration = $service->duracion_minutos ?: 60;
            $endTime = Carbon::parse($startTime)->addMinutes($duration)->format('H:i:s');

            // Concurrency Lock: Lock professional record during check to prevent race conditions
            Professional::where('id', $professional->id)->lockForUpdate()->first();

            // Verify slot is genuinely free
            if (!$this->isSlotAvailable($professional->id, $date, $startTime, $endTime)) {
                throw new InvalidArgumentException('El horario seleccionado ya no está disponible. Por favor elija otro turno.');
            }

            // Find or create client
            $clienteId = $data['cliente_id'] ?? null;
            if (!$clienteId && !empty($data['cliente'])) {
                $clientData = $data['cliente'];
                $client = Client::firstOrCreate(
                    [
                        'organizacion_id' => $professional->organizacion_id,
                        'email' => $clientData['email'],
                    ],
                    [
                        'nombre' => $clientData['nombre'],
                        'telefono' => $clientData['telefono'] ?? null,
                        'documento_identidad' => $clientData['documento_identidad'] ?? null,
                        'user_id' => $clientData['user_id'] ?? null,
                    ]
                );
                $clienteId = $client->id;
            }

            if (!$clienteId) {
                throw new InvalidArgumentException('Se requiere la información del cliente para agendar.');
            }

            $bookingCode = 'CONS-' . strtoupper(Str::random(6));

            $appointment = Appointment::create([
                'codigo_reserva' => $bookingCode,
                'organizacion_id' => $professional->organizacion_id,
                'servicio_id' => $service->id,
                'profesional_id' => $professional->id,
                'cliente_id' => $clienteId,
                'fecha' => $date,
                'hora_inicio' => $startTime,
                'hora_fin' => $endTime,
                'estado' => $data['estado'] ?? 'confirmada',
                'modalidad' => $data['modalidad'] ?? ($service->modalidad === 'hibrida' ? 'virtual' : $service->modalidad),
                'ubicacion_o_enlace' => $data['ubicacion_o_enlace'] ?? null,
                'notas_cliente' => $data['notas_cliente'] ?? null,
                'notas_internas' => $data['notas_internas'] ?? null,
            ]);

            // Audit history
            AppointmentHistory::create([
                'organizacion_id' => $appointment->organizacion_id,
                'cita_id' => $appointment->id,
                'user_id' => $actor?->id,
                'accion' => 'creada',
                'descripcion' => 'Cita reservada exitosamente con código ' . $bookingCode,
                'datos_nuevos' => $appointment->toArray(),
            ]);

            return $appointment;
        });
    }

    /**
     * Mueve una cita a otra fecha y hora (misma duración), con el mismo bloqueo que al reservar.
     *
     * @throws \InvalidArgumentException  Si el nuevo horario no está libre.
     */
    public function rescheduleAppointment(Appointment $appointment, string $newDate, string $newStartTime, ?User $actor = null, ?string $reason = null): Appointment
    {
        return DB::transaction(function () use ($appointment, $newDate, $newStartTime, $actor, $reason) {
            $professional = $appointment->professional;
            $service = $appointment->service;

            $startTime = Carbon::parse($newStartTime)->format('H:i:s');
            $duration = $service->duracion_minutos ?: 60;
            $endTime = Carbon::parse($startTime)->addMinutes($duration)->format('H:i:s');

            Professional::where('id', $professional->id)->lockForUpdate()->first();

            if (!$this->isSlotAvailable($professional->id, $newDate, $startTime, $endTime, $appointment->id)) {
                throw new InvalidArgumentException('El nuevo horario no está disponible.');
            }

            $oldData = [
                'fecha' => $appointment->fecha,
                'hora_inicio' => $appointment->hora_inicio,
                'hora_fin' => $appointment->hora_fin,
                'estado' => $appointment->estado,
            ];

            $appointment->update([
                'fecha' => $newDate,
                'hora_inicio' => $startTime,
                'hora_fin' => $endTime,
                'estado' => 'reprogramada',
            ]);

            AppointmentHistory::create([
                'organizacion_id' => $appointment->organizacion_id,
                'cita_id' => $appointment->id,
                'user_id' => $actor?->id,
                'accion' => 'reprogramada',
                'descripcion' => 'Cita reprogramada para el ' . $newDate . ' a las ' . $startTime . ($reason ? ' - Motivo: ' . $reason : ''),
                'datos_anteriores' => $oldData,
                'datos_nuevos' => [
                    'fecha' => $newDate,
                    'hora_inicio' => $startTime,
                    'hora_fin' => $endTime,
                    'motivo' => $reason,
                ],
            ]);

            return $appointment;
        });
    }

    /**
     * Cancela una cita y libera su horario; guarda el motivo y el cambio en el historial.
     */
    public function cancelAppointment(Appointment $appointment, ?User $actor = null, ?string $reason = null): Appointment
    {
        return DB::transaction(function () use ($appointment, $actor, $reason) {
            $oldData = ['estado' => $appointment->estado];

            $appointment->update([
                'estado' => 'cancelada',
                'motivo_cancelacion' => $reason,
            ]);

            AppointmentHistory::create([
                'organizacion_id' => $appointment->organizacion_id,
                'cita_id' => $appointment->id,
                'user_id' => $actor?->id,
                'accion' => 'cancelada',
                'descripcion' => 'Cita cancelada' . ($reason ? ' - Motivo: ' . $reason : ''),
                'datos_anteriores' => $oldData,
                'datos_nuevos' => [
                    'estado' => 'cancelada',
                    'motivo_cancelacion' => $reason,
                ],
            ]);

            return $appointment;
        });
    }

    /**
     * Cambia el estado de una cita (por ejemplo, a realizada o no_asistio) y lo registra en el historial.
     */
    public function updateStatus(Appointment $appointment, string $newStatus, ?User $actor = null, ?string $notes = null): Appointment
    {
        return DB::transaction(function () use ($appointment, $newStatus, $actor, $notes) {
            $oldStatus = $appointment->estado;
            $appointment->update([
                'estado' => $newStatus,
                'notas_internas' => $notes ?: $appointment->notas_internas,
            ]);

            AppointmentHistory::create([
                'organizacion_id' => $appointment->organizacion_id,
                'cita_id' => $appointment->id,
                'user_id' => $actor?->id,
                'accion' => $newStatus,
                'descripcion' => "Estado de cita cambiado de {$oldStatus} a {$newStatus}",
                'datos_anteriores' => ['estado' => $oldStatus],
                'datos_nuevos' => ['estado' => $newStatus, 'notas' => $notes],
            ]);

            return $appointment;
        });
    }
}
