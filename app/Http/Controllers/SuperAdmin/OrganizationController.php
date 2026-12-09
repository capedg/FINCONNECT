<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Organization;
use App\Models\Plan;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class OrganizationController extends Controller
{
    public function index()
    {
        $organizations = Organization::with('plan')
            ->withCount(['users', 'professionals', 'services', 'appointments'])
            ->latest()
            ->get();

        $plans = Plan::where('is_active', true)->get();

        return Inertia::render('SuperAdmin/Organizations/Index', [
            'organizations' => $organizations,
            'plans' => $plans,
        ]);
    }

    public function create()
    {
        $plans = Plan::where('is_active', true)->get();
        return Inertia::render('SuperAdmin/Organizations/Form', [
            'plans' => $plans,
            'organization' => null,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:organizaciones,slug',
            'plan_id' => 'required|exists:planes,id',
            'email' => 'nullable|email|max:255',
            'telefono' => 'nullable|string|max:50',
            'direccion' => 'nullable|string|max:255',
            'descripcion' => 'nullable|string',
            'color_primario' => 'nullable|string|max:20',
            'is_active' => 'boolean',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['nombre']);
            $count = Organization::where('slug', 'like', $validated['slug'] . '%')->count();
            if ($count > 0) {
                $validated['slug'] .= '-' . ($count + 1);
            }
        }

        Organization::create($validated);

        return redirect()->route('superadmin.organizations.index')->with('success', 'Organización creada exitosamente.');
    }

    public function edit(Organization $organization)
    {
        $plans = Plan::where('is_active', true)->get();
        return Inertia::render('SuperAdmin/Organizations/Form', [
            'organization' => $organization,
            'plans' => $plans,
        ]);
    }

    public function update(Request $request, Organization $organization)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:organizaciones,slug,' . $organization->id,
            'plan_id' => 'required|exists:planes,id',
            'email' => 'nullable|email|max:255',
            'telefono' => 'nullable|string|max:50',
            'direccion' => 'nullable|string|max:255',
            'descripcion' => 'nullable|string',
            'color_primario' => 'nullable|string|max:20',
            'is_active' => 'boolean',
        ]);

        $organization->update($validated);

        return redirect()->route('superadmin.organizations.index')->with('success', 'Organización actualizada exitosamente.');
    }

    public function destroy(Organization $organization)
    {
        $organization->delete();
        return redirect()->route('superadmin.organizations.index')->with('success', 'Organización eliminada correctamente.');
    }
}
