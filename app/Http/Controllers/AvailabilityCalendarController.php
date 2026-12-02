<?php

namespace App\Http\Controllers;

use App\Models\Availability;
use App\Models\AvailabilityBlock;
use App\Models\Professional;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/**
 * API JSON del calendario de disponibilidad (FullCalendar).
 * Un profesional solo gestiona su propia agenda; un admin elige el profesional con ?professional_id.
 * Las franjas son semanales (se repiten cada semana) y los bloqueos son de una fecha puntual.
 */
class AvailabilityCalendarController extends Controller
{
    private function professionalFor(Request $request): Professional
    {
        $user = $request->user();

        if ($user->rol === 'professional') {
            $professional = Professional::where('user_id', $user->id)->first()
                ?? Professional::where('email', $user->email)->first();
            abort_unless($professional, 403, 'Tu usuario no está vinculado a un perfil de consultor.');

            return $professional;
        }

        // El consultor independiente es admin y profesional a la vez: sin professional_id, maneja su propio horario
        if (! $request->filled('professional_id') && $user->rol === 'admin') {
            $own = Professional::where('user_id', $user->id)->first();
            abort_unless($own, 422, 'Elige el consultor cuyo horario quieres editar.');

            return $own;
        }

        // El scope de tenant impide elegir profesionales de otra organización
        return Professional::findOrFail($request->input('professional_id'));
    }

    private function ensureOwns(Professional $professional, $model): void
    {
        abort_unless((int) $model->profesional_id === (int) $professional->id, 403);
    }

    public function events(Request $request): JsonResponse
    {
        $professional = $this->professionalFor($request);
        $request->validate(['start' => 'required|date', 'end' => 'required|date|after:start']);

        $start = Carbon::parse($request->input('start'))->startOfDay();
        $end = Carbon::parse($request->input('end'))->startOfDay();

        $rules = Availability::where('profesional_id', $professional->id)->where('is_active', true)->get();
        $events = [];

        // Se expanden las franjas semanales a fechas concretas dentro del rango visible
        foreach (CarbonPeriod::create($start, $end->copy()->subDay()) as $day) {
            foreach ($rules->where('dia_semana', $day->dayOfWeek) as $rule) {
                $events[] = [
                    'id' => "slot-{$rule->id}-{$day->toDateString()}",
                    'title' => 'Disponible',
                    'start' => $day->toDateString() . 'T' . substr($rule->hora_inicio, 0, 5),
                    'end' => $day->toDateString() . 'T' . substr($rule->hora_fin, 0, 5),
                    'extendedProps' => ['kind' => 'slot', 'recordId' => $rule->id, 'interval' => $rule->intervalo_minutos],
                ];
            }
        }

        $blocks = AvailabilityBlock::where('profesional_id', $professional->id)
            ->whereBetween('fecha', [$start->toDateString(), $end->toDateString()])
            ->get();

        foreach ($blocks as $block) {
            $date = $block->fecha->toDateString();
            $events[] = [
                'id' => "block-{$block->id}",
                'title' => $block->motivo ?: 'Bloqueado',
                'start' => $block->todo_el_dia ? $date : $date . 'T' . substr($block->hora_inicio, 0, 5),
                'end' => $block->todo_el_dia ? null : $date . 'T' . substr($block->hora_fin, 0, 5),
                'allDay' => (bool) $block->todo_el_dia,
                'editable' => false,
                'extendedProps' => ['kind' => 'block', 'recordId' => $block->id],
            ];
        }

        return response()->json($events);
    }

    private function validateSlot(Request $request): array
    {
        $data = $request->validate([
            'dia_semana' => 'required|integer|min:0|max:6',
            'hora_inicio' => 'required|date_format:H:i',
            'hora_fin' => 'required|date_format:H:i|after:hora_inicio',
            'intervalo_minutos' => 'nullable|integer|min:15|max:240',
        ]);

        return $data;
    }

    private function assertNoOverlap(Professional $professional, array $data, ?int $ignoreId = null): void
    {
        $overlap = Availability::where('profesional_id', $professional->id)
            ->where('dia_semana', $data['dia_semana'])
            ->where('hora_inicio', '<', $data['hora_fin'])
            ->where('hora_fin', '>', $data['hora_inicio'])
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->exists();

        if ($overlap) {
            throw ValidationException::withMessages(['hora_inicio' => 'Esa franja se cruza con otra que ya tienes ese día.']);
        }
    }

    public function storeSlot(Request $request): JsonResponse
    {
        $professional = $this->professionalFor($request);
        $data = $this->validateSlot($request);
        $this->assertNoOverlap($professional, $data);

        Availability::create([
            'organizacion_id' => $professional->organizacion_id,
            'profesional_id' => $professional->id,
            'dia_semana' => $data['dia_semana'],
            'hora_inicio' => $data['hora_inicio'],
            'hora_fin' => $data['hora_fin'],
            'intervalo_minutos' => $data['intervalo_minutos'] ?? 60,
            'is_active' => true,
        ]);

        return response()->json(['message' => 'Franja agregada.'], 201);
    }

    public function updateSlot(Request $request, Availability $availability): JsonResponse
    {
        $professional = $this->professionalFor($request);
        $this->ensureOwns($professional, $availability);
        $data = $this->validateSlot($request);
        $this->assertNoOverlap($professional, $data, $availability->id);

        $availability->update([
            'dia_semana' => $data['dia_semana'],
            'hora_inicio' => $data['hora_inicio'],
            'hora_fin' => $data['hora_fin'],
        ]);

        return response()->json(['message' => 'Franja actualizada.']);
    }

    public function destroySlot(Request $request, Availability $availability): JsonResponse
    {
        $this->ensureOwns($this->professionalFor($request), $availability);
        $availability->delete();

        return response()->json(['message' => 'Franja eliminada.']);
    }

    public function storeBlock(Request $request): JsonResponse
    {
        $professional = $this->professionalFor($request);
        $data = $request->validate([
            'fecha' => 'required|date_format:Y-m-d|after_or_equal:today',
            'todo_el_dia' => 'boolean',
            'hora_inicio' => 'exclude_if:todo_el_dia,true|required|date_format:H:i',
            'hora_fin' => 'exclude_if:todo_el_dia,true|required|date_format:H:i|after:hora_inicio',
            'motivo' => 'nullable|string|max:255',
        ], ['fecha.after_or_equal' => 'Solo puedes bloquear fechas de hoy en adelante.']);
        $allDay = (bool) ($data['todo_el_dia'] ?? false);

        AvailabilityBlock::create([
            'organizacion_id' => $professional->organizacion_id,
            'profesional_id' => $professional->id,
            'fecha' => $data['fecha'],
            'hora_inicio' => $allDay ? null : $data['hora_inicio'],
            'hora_fin' => $allDay ? null : $data['hora_fin'],
            'todo_el_dia' => $allDay,
            'motivo' => ($data['motivo'] ?? null) ?: 'Bloqueado',
        ]);

        return response()->json(['message' => 'Bloqueo agregado.'], 201);
    }

    public function destroyBlock(Request $request, AvailabilityBlock $block): JsonResponse
    {
        $this->ensureOwns($this->professionalFor($request), $block);
        $block->delete();

        return response()->json(['message' => 'Bloqueo eliminado.']);
    }
}
