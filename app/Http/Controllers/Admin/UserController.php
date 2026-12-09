<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\User;
use App\Services\PlanLimitService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class UserController extends Controller
{
    public function __construct(protected PlanLimitService $planLimitService) {}

    public function index(Request $request)
    {
        $authUser = $request->user();

        $query = User::with('organization:id,nombre');

        if ($authUser->rol !== 'superadmin') {
            $query->where('organizacion_id', $authUser->organizacion_id);
        } elseif ($request->filled('organization_id')) {
            $query->where('organizacion_id', $request->organization_id);
        }

        $users = $query->orderBy('nombre')->get(['id', 'organizacion_id', 'nombre', 'email', 'rol', 'telefono', 'fecha_nacimiento', 'is_active', 'created_at']);
        $organizations = $authUser->rol === 'superadmin' ? Organization::all(['id', 'nombre']) : [];

        return Inertia::render('Admin/Users/Index', [
            'users' => $users,
            'organizations' => $organizations,
        ]);
    }

    public function create(Request $request)
    {
        $authUser = $request->user();
        $organizations = $authUser->rol === 'superadmin' ? Organization::where('is_active', true)->get(['id', 'nombre']) : [];

        return Inertia::render('Admin/Users/Create', [
            'organizations' => $organizations,
        ]);
    }

    public function store(Request $request)
    {
        $authUser = $request->user();
        $targetOrgId = $authUser->rol === 'superadmin' ? $request->input('organizacion_id') : $authUser->organizacion_id;

        $targetOrg = Organization::find($targetOrgId);
        if ($targetOrg && !$this->planLimitService->canAddUser($targetOrg)) {
            return back()->with('error', 'Se ha alcanzado el límite máximo de usuarios permitido por el plan.');
        }

        $validated = $request->validate([
            'organizacion_id'  => [$authUser->rol === 'superadmin' ? 'nullable' : 'nullable', 'exists:organizaciones,id'],
            'nombre'           => ['required', 'string', 'max:255'],
            'email'            => ['required', 'email', 'unique:usuarios'],
            'password'         => ['required', 'string', Password::defaults(), 'confirmed'],
            'rol'              => ['required', Rule::in($this->assignableRoles($authUser))],
            'telefono'         => ['nullable', 'string', 'max:20'],
            'fecha_nacimiento' => ['nullable', 'date'],
        ]);

        $user = User::create([
            'organizacion_id'  => $targetOrgId,
            'nombre'           => $validated['nombre'],
            'email'            => $validated['email'],
            'password'         => Hash::make($validated['password']),
            'rol'              => $validated['rol'] === 'user' ? 'client' : $validated['rol'],
            'telefono'         => $validated['telefono'] ?? null,
            'fecha_nacimiento' => $validated['fecha_nacimiento'] ?? null,
        ]);

        // El administrador ya conoce el correo; no se le exige verificarlo
        $user->markEmailAsVerified();

        ActivityLog::record('creado', 'usuario', $user, "Creó el usuario {$user->email} ({$user->rol})");

        return redirect()->route('admin.users.index')->with('success', 'Usuario creado correctamente.');
    }

    public function edit(Request $request, User $user)
    {
        $authUser = $request->user();

        if ($authUser->rol !== 'superadmin' && $user->organizacion_id !== $authUser->organizacion_id) {
            abort(403, 'No autorizado para editar este usuario.');
        }

        $organizations = $authUser->rol === 'superadmin' ? Organization::where('is_active', true)->get(['id', 'nombre']) : [];

        return Inertia::render('Admin/Users/Edit', [
            'user' => $user->only('id', 'organizacion_id', 'nombre', 'email', 'rol', 'telefono', 'fecha_nacimiento', 'is_active'),
            'organizations' => $organizations,
        ]);
    }

    public function update(Request $request, User $user)
    {
        $authUser = $request->user();

        if ($authUser->rol !== 'superadmin' && $user->organizacion_id !== $authUser->organizacion_id) {
            abort(403, 'No autorizado para modificar este usuario.');
        }

        $validated = $request->validate([
            'organizacion_id'  => ['nullable', 'exists:organizaciones,id'],
            'nombre'           => ['required', 'string', 'max:255'],
            'email'            => ['required', 'email', Rule::unique('usuarios')->ignore($user->id)],
            'password'         => ['nullable', 'string', Password::defaults(), 'confirmed'],
            'rol'              => ['required', Rule::in($this->assignableRoles($authUser))],
            'telefono'         => ['nullable', 'string', 'max:20'],
            'fecha_nacimiento' => ['nullable', 'date'],
        ]);

        $newRole = $validated['rol'] === 'user' ? 'client' : $validated['rol'];
        $movesOrg = $authUser->rol === 'superadmin' && array_key_exists('organizacion_id', $validated)
            && (int) $validated['organizacion_id'] !== (int) $user->organizacion_id;
        $leavesRole = $newRole !== $user->rol || $movesOrg;

        if ($leavesRole && ($reason = $user->removalBlockedReason())) {
            return back()->withErrors(['rol' => $reason])->withInput();
        }

        $user->nombre           = $validated['nombre'];
        $user->email            = $validated['email'];
        $user->rol              = $validated['rol'] === 'user' ? 'client' : $validated['rol'];
        $user->telefono         = $validated['telefono'] ?? null;
        $user->fecha_nacimiento = $validated['fecha_nacimiento'] ?? null;

        if ($authUser->rol === 'superadmin' && array_key_exists('organizacion_id', $validated)) {
            $user->organizacion_id = $validated['organizacion_id'];
        }

        if (!empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        ActivityLog::record('actualizado', 'usuario', $user, "Editó el usuario {$user->email}" . ($user->wasChanged('password') ? ' y cambió su contraseña' : ''));

        return redirect()->route('admin.users.index')->with('success', 'Usuario actualizado correctamente.');
    }

    /** Solo un superadmin puede crear o promover superadmins. */
    private function assignableRoles(User $authUser): array
    {
        return $authUser->rol === 'superadmin'
            ? ['superadmin', 'admin', 'professional', 'client', 'user']
            : ['admin', 'professional', 'client', 'user'];
    }

    public function destroy(Request $request, User $user)
    {
        $authUser = $request->user();

        if ($user->id === $authUser->id) {
            return back()->with('error', 'No puedes eliminar tu propio usuario.');
        }

        if ($authUser->rol !== 'superadmin' && $user->organizacion_id !== $authUser->organizacion_id) {
            abort(403, 'No autorizado.');
        }

        if ($reason = $user->removalBlockedReason()) {
            return back()->with('error', "No se puede eliminar a {$user->nombre}: " . lcfirst($reason));
        }

        $user->delete();
        ActivityLog::record('eliminado', 'usuario', $user, "Eliminó el usuario {$user->email}");

        return redirect()->route('admin.users.index')->with('success', 'Usuario eliminado.');
    }
}
