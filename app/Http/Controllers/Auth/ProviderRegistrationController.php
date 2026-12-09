<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Mail\ProviderStatusMail;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

/**
 * Registro de prestadores: un consultor independiente o una empresa consultora.
 *
 * Ambos quedan como una organización (el independiente es una organización de una sola persona,
 * cuyo usuario es administrador y profesional a la vez). La cuenta nace "pendiente": puede entrar
 * y configurar todo, pero no se publica ni recibe reservas hasta que el superadmin la apruebe.
 */
class ProviderRegistrationController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/ProviderRegister', [
            'plans' => Plan::where('is_active', true)
                ->orderBy('precio_mensual')
                ->get(['id', 'nombre', 'slug', 'descripcion', 'precio_mensual', 'max_profesionales', 'max_servicios', 'max_citas_mes']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $independiente = $request->input('tipo') === Organization::TIPO_INDEPENDIENTE;

        // El correo se normaliza en lugar de rechazarlo por tener mayúsculas o espacios
        if (is_string($request->input('email'))) {
            $request->merge(['email' => mb_strtolower(trim($request->input('email')))]);
        }

        $validated = $request->validate([
            'tipo' => ['required', Rule::in([Organization::TIPO_INDEPENDIENTE, Organization::TIPO_EMPRESA])],
            'plan_id' => ['required', Rule::exists('planes', 'id')->where('is_active', true)],

            // Datos del prestador
            'nombre_organizacion' => [$independiente ? 'nullable' : 'required', 'string', 'max:255'],
            'documento' => ['required', 'string', 'max:30', 'regex:/^[0-9A-Za-z.\-]+$/', Rule::unique('organizaciones', 'documento')],
            'telefono' => ['required', 'string', 'max:30'],
            'ciudad' => ['required', 'string', 'max:120'],
            'direccion' => ['nullable', 'string', 'max:255'],
            'sector' => [$independiente ? 'nullable' : 'required', 'string', 'max:120'],
            'tamano_equipo' => [$independiente ? 'nullable' : 'required', 'integer', 'min:1', 'max:1000'],
            'especialidad' => [$independiente ? 'required' : 'nullable', 'string', 'max:255'],
            'titulo_profesional' => ['nullable', 'string', 'max:255'],
            'descripcion' => ['nullable', 'string', 'max:1000'],

            // Cuenta de acceso (para la empresa, la del representante)
            'nombre' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email:rfc', 'max:255', 'unique:usuarios,email'],
            'password' => ['required', 'confirmed', Password::defaults()],
            'acepta_terminos' => ['accepted'],
        ], [
            'documento.regex' => 'El documento solo puede tener números, letras, puntos y guiones.',
            'documento.unique' => 'Ya existe una cuenta registrada con este documento. Inicia sesión o escríbenos si crees que es un error.',
            'acepta_terminos.accepted' => 'Debes aceptar los términos para continuar.',
            'email.unique' => 'Ya existe una cuenta con este correo. Inicia sesión o usa otro correo.',
        ]);

        $user = DB::transaction(function () use ($validated, $independiente) {
            $nombreVisible = $independiente ? $validated['nombre'] : $validated['nombre_organizacion'];

            $organization = new Organization([
                'nombre' => $nombreVisible,
                'tipo' => $validated['tipo'],
                'documento' => $validated['documento'],
                'slug' => $this->uniqueSlug($nombreVisible),
                'email' => $validated['email'],
                'telefono' => $validated['telefono'],
                'ciudad' => $validated['ciudad'],
                'direccion' => $validated['direccion'] ?? null,
                'sector' => $independiente ? ($validated['especialidad'] ?? null) : $validated['sector'],
                'tamano_equipo' => $independiente ? 1 : $validated['tamano_equipo'],
                'descripcion' => $validated['descripcion'] ?? null,
                'plan_id' => $validated['plan_id'],
                'is_active' => true,
            ]);
            $organization->estado_aprobacion = Organization::PENDIENTE;
            $organization->save();

            $user = User::create([
                'organizacion_id' => $organization->id,
                'nombre' => $validated['nombre'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'rol' => 'admin',
                'telefono' => $validated['telefono'],
            ]);

            // El independiente atiende sus propias citas: también es el único profesional de su organización
            if ($independiente) {
                Professional::create([
                    'organizacion_id' => $organization->id,
                    'user_id' => $user->id,
                    'nombre' => $validated['nombre'],
                    'email' => $validated['email'],
                    'telefono' => $validated['telefono'],
                    'especialidad' => $validated['especialidad'],
                    'titulo_profesional' => $validated['titulo_profesional'] ?? null,
                    'biografia' => $validated['descripcion'] ?? null,
                    'is_active' => true,
                ]);
            }

            return $user;
        });

        try {
            Mail::to($user->email)->send(new ProviderStatusMail($user->organization, ProviderStatusMail::RECIBIDA, $user->nombre));
        } catch (Throwable $e) {
            report($e);
        }

        event(new Registered($user));
        Auth::login($user);

        return redirect()->route('dashboard')->with('success', 'Recibimos tu solicitud. Mientras la revisamos, configura tus servicios y tu horario.');
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'prestador';
        $slug = $base;
        $i = 2;
        while (Organization::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
