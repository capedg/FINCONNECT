<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Professional;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AvailabilityController extends Controller
{
    // Solo pinta la página: las franjas y bloqueos los gestiona AvailabilityCalendarController vía JSON
    public function index(Request $request)
    {
        $professionals = Professional::where('is_active', true)->get(['id', 'nombre', 'especialidad']);
        $selectedId = $request->input('professional_id', $professionals->first()?->id);

        return Inertia::render('Admin/Availability/Index', [
            'professionals' => $professionals,
            'selectedProfessional' => $selectedId ? $professionals->firstWhere('id', (int) $selectedId) : null,
        ]);
    }
}
