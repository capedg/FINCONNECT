<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/AuthLanding', [
            'canResetPassword' => true,
            'status'           => session('status'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        // El registro público es solo para clientes: los consultores los crea el admin de su consultora
        $rules = [
            'nombre'   => ['required', 'string', 'max:255'],
            'email'    => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:usuarios'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'telefono' => ['nullable', 'string', 'max:20'],
            'rol'      => ['nullable', Rule::in(['client'])],
        ];

        $v = $request->validate($rules, [
            'rol.in' => 'Las cuentas de consultor las crea el administrador de tu consultora.',
        ]);

        $user = User::create([
            'nombre'   => $v['nombre'],
            'email'    => $v['email'],
            'password' => Hash::make($v['password']),
            'rol'      => 'client',
            'telefono' => $request->telefono,
        ]);

        event(new Registered($user));
        Auth::login($user);

        return redirect(route('dashboard', absolute: false));
    }
}
