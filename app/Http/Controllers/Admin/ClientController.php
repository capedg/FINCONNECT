<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClientController extends Controller
{
    public function index(Request $request)
    {
        $clients = Client::withCount('appointments')
            ->with(['appointments' => function ($q) {
                $q->latest()->limit(1);
            }])
            ->latest()
            ->get();

        return Inertia::render('Admin/Clients/Index', [
            'clients' => $clients,
        ]);
    }

    public function store(Request $request)
    {
        $authUser = $request->user();

        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'telefono' => 'nullable|string|max:50',
            'documento_identidad' => 'nullable|string|max:50',
            'notas' => 'nullable|string',
        ]);

        Client::create([
            'organizacion_id' => $authUser->organizacion_id,
            'nombre' => $validated['nombre'],
            'email' => $validated['email'],
            'telefono' => $validated['telefono'] ?? null,
            'documento_identidad' => $validated['documento_identidad'] ?? null,
            'notas' => $validated['notas'] ?? null,
        ]);

        return redirect()->route('admin.clients.index')->with('success', 'Cliente registrado correctamente.');
    }

    public function update(Request $request, Client $client)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'telefono' => 'nullable|string|max:50',
            'documento_identidad' => 'nullable|string|max:50',
            'notas' => 'nullable|string',
        ]);

        $client->update($validated);

        return redirect()->route('admin.clients.index')->with('success', 'Cliente actualizado correctamente.');
    }

    public function show(Client $client)
    {
        $client->load(['appointments' => function ($q) {
            $q->with(['service', 'professional'])->latest();
        }]);

        return Inertia::render('Admin/Clients/Show', [
            'client' => $client,
        ]);
    }

    public function destroy(Client $client)
    {
        $hasActive = $client->appointments()->whereIn('estado', ['pendiente', 'confirmada', 'reprogramada'])->exists();
        if ($hasActive) {
            return back()->with('error', 'No se puede eliminar un cliente con citas pendientes.');
        }

        $client->delete();

        return redirect()->route('admin.clients.index')->with('success', 'Cliente eliminado.');
    }
}
