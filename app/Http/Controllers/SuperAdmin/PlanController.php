<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PlanController extends Controller
{
    public function index()
    {
        $plans = Plan::withCount('organizations')->get();
        return Inertia::render('SuperAdmin/Plans/Index', [
            'plans' => $plans,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:planes,slug',
            'descripcion' => 'nullable|string',
            'precio_mensual' => 'required|numeric|min:0',
            'max_usuarios' => 'required|integer|min:1',
            'max_profesionales' => 'required|integer|min:1',
            'max_servicios' => 'required|integer|min:1',
            'max_citas_mes' => 'required|integer|min:1',
            'is_active' => 'boolean',
        ]);

        Plan::create($validated);

        return redirect()->route('superadmin.plans.index')->with('success', 'Plan creado exitosamente.');
    }

    public function update(Request $request, Plan $plan)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:planes,slug,' . $plan->id,
            'descripcion' => 'nullable|string',
            'precio_mensual' => 'required|numeric|min:0',
            'max_usuarios' => 'required|integer|min:1',
            'max_profesionales' => 'required|integer|min:1',
            'max_servicios' => 'required|integer|min:1',
            'max_citas_mes' => 'required|integer|min:1',
            'is_active' => 'boolean',
        ]);

        $plan->update($validated);

        return redirect()->route('superadmin.plans.index')->with('success', 'Plan actualizado exitosamente.');
    }
}
