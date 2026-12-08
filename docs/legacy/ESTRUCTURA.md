# Estructura del Proyecto y Patrón MVC

Este documento explica cómo está organizado el proyecto **Consultorias** y cómo se aplica el patrón **Modelo–Vista–Controlador (MVC)** dentro de Laravel 12 con React + Inertia.js.

---

## Árbol de carpetas principal

```
Consultorias/
│
├── app/                        ← Lógica del servidor (PHP)
│   ├── Http/
│   │   ├── Controllers/        ← Controladores MVC
│   │   │   ├── Admin/
│   │   │   │   └── UserController.php   ← CRUD de usuarios (panel admin)
│   │   │   ├── Controller.php           ← Clase base
│   │   │   └── ProfileController.php    ← Perfil del usuario autenticado
│   │   ├── Middleware/
│   │   │   ├── AdminMiddleware.php      ← Protege rutas de administración
│   │   │   └── HandleInertiaRequests.php← Inyecta datos globales a React
│   │   └── Requests/
│   │       └── ProfileUpdateRequest.php ← Validación del formulario de perfil
│   ├── Models/
│   │   └── User.php            ← Modelo Eloquent (tabla: usuarios)
│   └── Providers/
│       └── AppServiceProvider.php
│
├── database/
│   ├── migrations/             ← Definen la estructura de la base de datos
│   │   ├── 0001_01_01_000000_create_users_table.php   ← Tabla "usuarios"
│   │   ├── 2026_08_18_153220_add_role_to_users_table.php
│   │   └── 2026_08_18_155603_add_phone_birthdate_to_users_table.php
│   ├── factories/
│   │   └── UserFactory.php     ← Generador de datos de prueba
│   └── seeders/
│       └── DatabaseSeeder.php
│
├── resources/
│   ├── css/
│   │   └── app.css             ← Tailwind CSS + fuente Syne + estilos base
│   └── js/                     ← Código React (Vista en el MVC)
│       ├── app.jsx             ← Punto de entrada de Inertia/React
│       ├── bootstrap.js
│       ├── Components/         ← Componentes reutilizables
│       │   ├── TextInput.jsx
│       │   ├── InputLabel.jsx
│       │   ├── Modal.jsx
│       │   └── ...
│       ├── Layouts/            ← Envuelven todas las páginas
│       │   ├── AdminLayout.jsx ← Layout del panel de administración
│       │   ├── AuthenticatedLayout.jsx
│       │   └── GuestLayout.jsx ← Login / Registro
│       └── Pages/              ← Páginas renderizadas por Inertia
│           ├── Dashboard.jsx   ← Panel principal
│           ├── Welcome.jsx     ← Página pública
│           ├── Admin/
│           │   └── Users/
│           │       ├── Index.jsx   ← Lista de usuarios
│           │       ├── Create.jsx  ← Formulario de creación
│           │       └── Edit.jsx    ← Formulario de edición
│           ├── Auth/
│           │   ├── Login.jsx
│           │   ├── Register.jsx
│           │   └── ...
│           └── Profile/
│               ├── Edit.jsx
│               └── Partials/
│                   ├── UpdateProfileInformationForm.jsx
│                   ├── UpdatePasswordForm.jsx
│                   └── DeleteUserForm.jsx
│
├── routes/
│   ├── web.php                 ← Rutas principales (GET, POST, etc.)
│   └── auth.php                ← Rutas de autenticación (Breeze)
│
├── public/
│   ├── index.php               ← Punto de entrada HTTP
│   ├── build/                  ← Assets compilados por Vite (CSS + JS)
│   └── .htaccess               ← Reescritura de URLs para Apache
│
├── config/                     ← Configuración de Laravel (DB, sesiones, etc.)
├── storage/                    ← Logs, sesiones, caché de vistas
├── tailwind.config.js          ← Configuración de Tailwind CSS
├── vite.config.js              ← Configuración de Vite (bundler)
├── composer.json               ← Dependencias PHP
└── package.json                ← Dependencias JavaScript
```

---

## El patrón MVC en este proyecto

Laravel sigue el patrón **MVC**. Con Inertia.js la Vista se traslada al frontend en React, pero la separación de responsabilidades se mantiene igual.

```
Petición HTTP
     │
     ▼
  routes/web.php          ← Define qué URL llama a qué Controlador
     │
     ▼
  Controlador (PHP)       ← Recibe la petición, consulta el Modelo, prepara datos
     │
     ├──► Modelo (PHP)    ← Accede a la base de datos vía Eloquent ORM
     │
     └──► Inertia::render ← Envía datos como props a React
               │
               ▼
          Página React     ← Renderiza la interfaz con los datos recibidos
```

---

### Modelo — `app/Models/User.php`

El Modelo representa la tabla `usuarios` en la base de datos. Con Eloquent solo defines la tabla y los campos permitidos; Laravel se encarga de las consultas SQL.

```php
class User extends Authenticatable
{
    protected $table    = 'usuarios';   // nombre de la tabla en BD
    protected $fillable = [             // campos permitidos para asignación masiva
        'nombre', 'email', 'password', 'rol', 'telefono', 'fecha_nacimiento',
    ];
    protected $hidden = ['password', 'remember_token']; // no se exponen en JSON
}
```

**Consultas habituales usadas en este proyecto:**

```php
User::count();                           // total de usuarios
User::where('rol', 'admin')->count();    // solo administradores
User::orderBy('nombre')->get([...]);     // lista ordenada con columnas específicas
User::create([...]);                     // insertar usuario
$user->save();                           // actualizar usuario
$user->delete();                         // eliminar usuario
```

---

### Controlador — `app/Http/Controllers/Admin/UserController.php`

El Controlador recibe la petición HTTP, aplica la lógica de negocio (validación, consultas al modelo) y devuelve una respuesta. En este proyecto usa `Inertia::render()` en lugar de vistas Blade.

| Método | Ruta | Descripción |
|--------|------|-------------|
| `index()` | GET /admin/users | Lista todos los usuarios |
| `create()` | GET /admin/users/create | Muestra formulario de creación |
| `store()` | POST /admin/users | Valida y guarda un nuevo usuario |
| `edit()` | GET /admin/users/{id}/edit | Muestra formulario de edición |
| `update()` | PUT /admin/users/{id} | Valida y actualiza el usuario |
| `destroy()` | DELETE /admin/users/{id} | Elimina el usuario |

**Ejemplo — método `store()`:**

```php
public function store(Request $request)
{
    // 1. Validar los datos recibidos del formulario React
    $validated = $request->validate([
        'nombre'   => ['required', 'string', 'max:255'],
        'email'    => ['required', 'email', 'unique:usuarios'],
        'password' => ['required', 'string', 'min:8', 'confirmed'],
        'rol'      => ['required', Rule::in(['admin', 'user'])],
    ]);

    // 2. Crear el usuario en la base de datos (vía Modelo)
    User::create([
        'nombre'   => $validated['nombre'],
        'email'    => $validated['email'],
        'password' => Hash::make($validated['password']),
        'rol'      => $validated['rol'],
    ]);

    // 3. Redirigir con mensaje de éxito
    return redirect()->route('admin.users.index')
                     ->with('success', 'Usuario creado correctamente.');
}
```

---

### Vista — `resources/js/Pages/Admin/Users/`

Las Vistas son componentes React. Inertia.js las "conecta" con Laravel: el controlador llama a `Inertia::render('Admin/Users/Index', ['users' => ...])` y React recibe los datos como **props**, sin necesidad de llamadas API adicionales.

**Flujo completo de ejemplo — listar usuarios:**

```
1. Navegador → GET /admin/users

2. routes/web.php
   Route::resource('users', UserController::class)
   → llama a UserController@index

3. UserController@index
   return Inertia::render('Admin/Users/Index', [
       'users' => User::orderBy('nombre')->get([...])
   ]);

4. React recibe los datos como props
   export default function Index({ users }) {
       return (
           <AdminLayout>
               {users.map(user => <UserCard user={user} />)}
           </AdminLayout>
       );
   }

5. El navegador renderiza la lista sin recargar la página (SPA)
```

---

### Rutas — `routes/web.php`

Las rutas conectan URLs con controladores y aplican middleware de protección.

```php
// Rutas públicas
Route::get('/', fn() => Inertia::render('Welcome'));

// Dashboard (requiere login + email verificado)
Route::get('/dashboard', fn() => Inertia::render('Dashboard', [...]))
    ->middleware(['auth', 'verified'])
    ->name('dashboard');

// Panel de administración (requiere login + admin)
Route::middleware(['auth', 'verified', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::resource('users', UserController::class)->except(['show']);
    });
```

---

### Middleware — `app/Http/Middleware/AdminMiddleware.php`

El middleware `admin` protege todas las rutas del panel. Se ejecuta antes del controlador y aborta con 403 si el usuario no tiene rol de administrador.

```php
public function handle(Request $request, Closure $next): Response
{
    if (!auth()->check() || auth()->user()->rol !== 'admin') {
        abort(403, 'Acceso no autorizado.');
    }
    return $next($request);
}
```

---

## Flujo de autenticación

```
/login  →  LoginController (Breeze)  →  sesión PHP  →  /dashboard
                                              │
                                    HandleInertiaRequests
                                    (inyecta auth.user como
                                     prop global en React)
```

El middleware `HandleInertiaRequests` comparte el usuario autenticado con todas las páginas React mediante `usePage().props.auth.user`. Así el `AdminLayout` puede mostrar el nombre y rol del usuario en el sidebar sin hacer ninguna petición adicional.

---

## Resumen de responsabilidades

| Capa | Archivo(s) clave | Responsabilidad |
|------|-----------------|-----------------|
| **Modelo** | `app/Models/User.php` | Representa la tabla `usuarios`, gestiona datos con Eloquent |
| **Controlador** | `app/Http/Controllers/Admin/UserController.php` | Lógica CRUD, validación, respuesta Inertia |
| **Vista** | `resources/js/Pages/Admin/Users/*.jsx` | Interfaz de usuario en React |
| **Layout** | `resources/js/Layouts/AdminLayout.jsx` | Sidebar + estructura compartida del panel |
| **Rutas** | `routes/web.php` | Mapea URLs a controladores, aplica middleware |
| **Middleware** | `app/Http/Middleware/AdminMiddleware.php` | Control de acceso por rol |
| **Migraciones** | `database/migrations/` | Define y versiona el esquema de la BD |
