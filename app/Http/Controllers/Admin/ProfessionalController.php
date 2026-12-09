<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\Professional;
use App\Models\Service;
use App\Models\User;
use App\Services\OrganizationDashboard;
use App\Services\PlanLimitService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class ProfessionalController extends Controller
{
    public function __construct(protected PlanLimitService $planLimitService) {}

    public function index(Request $request)
    {
        $professionals = Professional::with(['services', 'organization'])
            ->withCount(['appointments' => function ($q) {
                $q->whereIn('estado', ['pendiente', 'confirmada', 'reprogramada']);
            }])
            ->latest()
            ->get();

        return Inertia::render('Admin/Professionals/Index', [
            'professionals' => $professionals,
        ]);
    }

    /** Ficha del consultor: estado, carga de la semana, historial y su disponibilidad. */
    public function show(Professional $professional, OrganizationDashboard $dashboard)
    {
        $today = Carbon::today();
        $weekStart = $today->copy()->startOfWeek();

        $week = $professional->appointments()
            ->whereBetween('fecha', [$weekStart->toDateString(), $weekStart->copy()->addDays(6)->toDateString()])
            ->where('estado', '!=', 'cancelada')
            ->with(['service:id,nombre', 'client:id,nombre'])
            ->orderBy('fecha')->orderBy('hora_inicio')
            ->get();

        $history = $professional->appointments()
            ->where(fn ($q) => $q->where('fecha', '<', $today->toDateString())->orWhereIn('estado', ['realizada', 'no_asistio', 'cancelada']))
            ->with(['service:id,nombre', 'client:id,nombre'])
            ->orderByDesc('fecha')->orderByDesc('hora_inicio')
            ->limit(12)
            ->get();

        return Inertia::render('Admin/Professionals/Show', [
            'professional' => $professional->load('services:id,nombre'),
            'summary' => $dashboard->professionalSummary($professional),
            'weekAppointments' => $week,
            'history' => $history,
        ]);
    }

    public function create(Request $request)
    {
        $services = Service::where('is_active', true)->get(['id', 'nombre', 'duracion_minutos', 'precio']);
        return Inertia::render('Admin/Professionals/Form', [
            'professional' => null,
            'services' => $services,
        ]);
    }

    public function store(Request $request)
    {
        $authUser = $request->user();
        $targetOrg = $authUser->organization;

        if ($targetOrg && !$this->planLimitService->canAddProfessional($targetOrg)) {
            return back()->with('error', 'Límite de profesionales alcanzado para el plan actual de la organización.');
        }

        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'telefono' => 'nullable|string|max:50',
            'especialidad' => 'required|string|max:255',
            'titulo_profesional' => 'nullable|string|max:255',
            'biografia' => 'nullable|string',
            'is_active' => 'boolean',
            'service_ids' => 'nullable|array',
            'service_ids.*' => 'exists:servicios,id',
            'create_user_account' => 'boolean',
            // Sin contraseña por defecto: si se crea la cuenta, el admin define una segura
            'password' => ['exclude_unless:create_user_account,true', 'required', 'string', Password::defaults()],
        ], [
            'password.required' => 'Define una contraseña inicial para la cuenta del consultor.',
        ]);

        $userId = null;
        if (!empty($validated['create_user_account'])) {
            $existing = User::where('email', $validated['email'])->first();

            // Un correo de otra organización nunca se vincula: sería darle acceso a un usuario ajeno
            if ($existing && $existing->organizacion_id !== $authUser->organizacion_id) {
                throw ValidationException::withMessages(['email' => 'Ese correo ya pertenece a otro usuario de la plataforma.']);
            }

            $user = $existing;
            if (!$user) {
                $user = User::create([
                    'organizacion_id' => $authUser->organizacion_id,
                    'nombre' => $validated['nombre'],
                    'email' => $validated['email'],
                    'password' => Hash::make($validated['password']),
                    'rol' => 'professional',
                    'telefono' => $validated['telefono'] ?? null,
                ]);
                // Igual que en Usuarios: la cuenta la crea el admin, así que el correo se da por verificado
                $user->markEmailAsVerified();
            }
            $userId = $user->id;
        }

        $professional = Professional::create([
            'organizacion_id' => $authUser->organizacion_id,
            'user_id' => $userId,
            'nombre' => $validated['nombre'],
            'email' => $validated['email'],
            'telefono' => $validated['telefono'] ?? null,
            'especialidad' => $validated['especialidad'],
            'titulo_profesional' => $validated['titulo_profesional'] ?? null,
            'biografia' => $validated['biografia'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        if (!empty($validated['service_ids'])) {
            $professional->services()->sync($validated['service_ids']);
        }

        ActivityLog::record('creado', 'consultor', $professional, "Agregó al consultor {$professional->nombre}" . ($userId ? ' con cuenta de acceso' : ''));

        return redirect()->route('admin.professionals.index')->with('success', 'Profesional registrado exitosamente.');
    }

    public function edit(Professional $professional)
    {
        $professional->load('services:id,nombre');
        $services = Service::where('is_active', true)->get(['id', 'nombre', 'duracion_minutos', 'precio']);

        return Inertia::render('Admin/Professionals/Form', [
            'professional' => $professional,
            'services' => $services,
        ]);
    }

    public function update(Request $request, Professional $professional)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'telefono' => 'nullable|string|max:50',
            'especialidad' => 'required|string|max:255',
            'titulo_profesional' => 'nullable|string|max:255',
            'biografia' => 'nullable|string',
            'is_active' => 'boolean',
            'service_ids' => 'nullable|array',
            'service_ids.*' => 'exists:servicios,id',
        ]);

        $professional->update([
            'nombre' => $validated['nombre'],
            'email' => $validated['email'],
            'telefono' => $validated['telefono'] ?? null,
            'especialidad' => $validated['especialidad'],
            'titulo_profesional' => $validated['titulo_profesional'] ?? null,
            'biografia' => $validated['biografia'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        if (isset($validated['service_ids'])) {
            $professional->services()->sync($validated['service_ids']);
        }

        $wasToggled = $professional->wasChanged('is_active');
        ActivityLog::record('actualizado', 'consultor', $professional, $wasToggled
            ? ($professional->is_active ? "Reactivó al consultor {$professional->nombre}" : "Desactivó al consultor {$professional->nombre}")
            : "Editó los datos del consultor {$professional->nombre}");

        return redirect()->route('admin.professionals.index')->with('success', 'Profesional actualizado correctamente.');
    }

    public function destroy(Professional $professional)
    {
        $hasAppointments = $professional->appointments()->whereIn('estado', ['pendiente', 'confirmada', 'reprogramada'])->exists();
        if ($hasAppointments) {
            return back()->with('error', 'No se puede eliminar un profesional con citas activas pendientes.');
        }

        $professional->delete();
        ActivityLog::record('eliminado', 'consultor', $professional, "Eliminó al consultor {$professional->nombre}");

        return redirect()->route('admin.professionals.index')->with('success', 'Profesional eliminado.');
    }
}
