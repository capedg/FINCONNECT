<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Professional;
use App\Models\Service;
use App\Services\PlanLimitService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ServiceController extends Controller
{
    public function __construct(protected PlanLimitService $planLimitService) {}

    public function index()
    {
        $services = Service::with('professionals:id,nombre')
            ->withCount('appointments')
            ->latest()
            ->get();

        return Inertia::render('Admin/Services/Index', [
            'services' => $services,
        ]);
    }

    public function create()
    {
        $professionals = Professional::where('is_active', true)->get(['id', 'nombre', 'especialidad']);

        return Inertia::render('Admin/Services/Form', [
            'service' => null,
            'professionals' => $professionals,
        ]);
    }

    public function store(Request $request)
    {
        $authUser = $request->user();
        $targetOrg = $authUser->organization;

        if ($targetOrg && !$this->planLimitService->canAddService($targetOrg)) {
            return back()->with('error', 'Límite de servicios alcanzado para el plan actual de la organización.');
        }

        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
            'duracion_minutos' => 'required|integer|min:15|max:480',
            'precio' => 'required|numeric|min:0',
            'modalidad' => 'required|in:presencial,virtual,hibrida',
            'color' => 'nullable|string|max:20',
            'is_active' => 'boolean',
            'professional_ids' => 'nullable|array',
            'professional_ids.*' => 'exists:profesionales,id',
        ]);

        $service = Service::create([
            'organizacion_id' => $authUser->organizacion_id,
            'nombre' => $validated['nombre'],
            'descripcion' => $validated['descripcion'] ?? null,
            'duracion_minutos' => $validated['duracion_minutos'],
            'precio' => $validated['precio'],
            'modalidad' => $validated['modalidad'],
            'color' => $validated['color'] ?? '#3B82F6',
            'is_active' => $validated['is_active'] ?? true,
        ]);

        if (!empty($validated['professional_ids'])) {
            $service->professionals()->sync($validated['professional_ids']);
        }

        ActivityLog::record('creado', 'servicio', $service, "Creó el servicio {$service->nombre}");

        return redirect()->route('admin.services.index')->with('success', 'Servicio registrado exitosamente.');
    }

    public function edit(Service $service)
    {
        $service->load('professionals:id,nombre');
        $professionals = Professional::where('is_active', true)->get(['id', 'nombre', 'especialidad']);

        return Inertia::render('Admin/Services/Form', [
            'service' => $service,
            'professionals' => $professionals,
        ]);
    }

    public function update(Request $request, Service $service)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
            'duracion_minutos' => 'required|integer|min:15|max:480',
            'precio' => 'required|numeric|min:0',
            'modalidad' => 'required|in:presencial,virtual,hibrida',
            'color' => 'nullable|string|max:20',
            'is_active' => 'boolean',
            'professional_ids' => 'nullable|array',
            'professional_ids.*' => 'exists:profesionales,id',
        ]);

        $service->update([
            'nombre' => $validated['nombre'],
            'descripcion' => $validated['descripcion'] ?? null,
            'duracion_minutos' => $validated['duracion_minutos'],
            'precio' => $validated['precio'],
            'modalidad' => $validated['modalidad'],
            'color' => $validated['color'] ?? '#3B82F6',
            'is_active' => $validated['is_active'] ?? true,
        ]);

        if (isset($validated['professional_ids'])) {
            $service->professionals()->sync($validated['professional_ids']);
        }

        ActivityLog::record('actualizado', 'servicio', $service, "Editó el servicio {$service->nombre}");

        return redirect()->route('admin.services.index')->with('success', 'Servicio actualizado correctamente.');
    }

    public function destroy(Service $service)
    {
        $hasAppointments = $service->appointments()->whereIn('estado', ['pendiente', 'confirmada', 'reprogramada'])->exists();
        if ($hasAppointments) {
            return back()->with('error', 'No se puede eliminar un servicio con citas pendientes activas.');
        }

        $service->delete();
        ActivityLog::record('eliminado', 'servicio', $service, "Eliminó el servicio {$service->nombre}");

        return redirect()->route('admin.services.index')->with('success', 'Servicio eliminado correctamente.');
    }
}
