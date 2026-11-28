<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\AppointmentHistory;
use App\Models\Availability;
use App\Models\Client;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Crear Planes SaaS
        $planBasico = Plan::firstOrCreate(
            ['slug' => 'basico'],
            [
                'nombre' => 'Básico',
                'descripcion' => 'Ideal para consultores independientes y pequeñas firmas.',
                'precio_mensual' => 29.00,
                'max_usuarios' => 5,
                'max_profesionales' => 2,
                'max_servicios' => 5,
                'max_citas_mes' => 50,
                'caracteristicas' => ['Agenda online', 'Gestión de clientes', 'Recordatorios básicos'],
                'is_active' => true,
            ]
        );

        $planProfesional = Plan::firstOrCreate(
            ['slug' => 'profesional'],
            [
                'nombre' => 'Profesional',
                'descripcion' => 'Diseñado para empresas y firmas de consultoría en crecimiento.',
                'precio_mensual' => 79.00,
                'max_usuarios' => 15,
                'max_profesionales' => 8,
                'max_servicios' => 20,
                'max_citas_mes' => 250,
                'caracteristicas' => ['Múltiples profesionales', 'Página pública personalizada', 'Historial y auditoría', 'Prevención de solapamientos'],
                'is_active' => true,
            ]
        );

        $planEmpresarial = Plan::firstOrCreate(
            ['slug' => 'empresarial'],
            [
                'nombre' => 'Empresarial',
                'descripcion' => 'Potencia y capacidad máxima para organizaciones consolidadas.',
                'precio_mensual' => 199.00,
                'max_usuarios' => 50,
                'max_profesionales' => 25,
                'max_servicios' => 50,
                'max_citas_mes' => 1000,
                'caracteristicas' => ['Capacidad ilimitada de consultas', 'Soporte prioritario', 'Personalización de marca', 'Reportes avanzados'],
                'is_active' => true,
            ]
        );

        // 2. Crear Organizaciones Demo
        $orgAlpha = Organization::firstOrCreate(
            ['slug' => 'alpha-finanzas'],
            [
                'plan_id' => $planProfesional->id,
                'nombre' => 'Consultoría Financiera Alpha',
                'email' => 'contacto@alphafinanzas.com',
                'telefono' => '+57 300 123 4567',
                'direccion' => 'Av. Empresarial 100, Piso 12',
                'descripcion' => 'Firma líder en asesoría financiera corporativa, planeación tributaria y estructuración patrimonial.',
                'color_primario' => '#2563EB',
                'is_active' => true,
            ]
        );

        $orgNexus = Organization::firstOrCreate(
            ['slug' => 'nexus-legal'],
            [
                'plan_id' => $planEmpresarial->id,
                'nombre' => 'Nexus Legal & Estrategia',
                'email' => 'info@nexuslegal.com',
                'telefono' => '+57 310 987 6543',
                'direccion' => 'Torre Financiera Norte, Of. 804',
                'descripcion' => 'Especialistas en consultoría legal corporativa, contratos internacionales y propiedad intelectual.',
                'color_primario' => '#0D9488',
                'is_active' => true,
            ]
        );

        // 3. Crear Usuarios por Rol
        // Superadmin Global
        $superadmin = User::firstOrCreate(
            ['email' => 'superadmin@plataforma.com'],
            [
                'nombre' => 'Super Administrador',
                'password' => Hash::make('admin123'),
                'rol' => 'superadmin',
                'telefono' => '+1 800 555 0199',
            ]
        );

        // Admin del proyecto base existente (mantener compatibilidad)
        User::updateOrCreate(
            ['email' => 'admin@consultorias.com'],
            [
                'organizacion_id' => $orgAlpha->id,
                'nombre' => 'Administrador Alpha',
                'password' => Hash::make('admin123'),
                'rol' => 'admin',
                'telefono' => '+57 300 111 2233',
                'fecha_nacimiento' => '1988-04-12',
            ]
        );

        // Admin Organización Alpha
        $adminAlpha = User::firstOrCreate(
            ['email' => 'admin@alpha.com'],
            [
                'organizacion_id' => $orgAlpha->id,
                'nombre' => 'Gerencia Alpha',
                'password' => Hash::make('admin123'),
                'rol' => 'admin',
                'telefono' => '+57 300 222 3344',
            ]
        );

        // Profesional 1 (Carlos Mendoza)
        $userProf1 = User::firstOrCreate(
            ['email' => 'carlos.mendoza@alpha.com'],
            [
                'organizacion_id' => $orgAlpha->id,
                'nombre' => 'Carlos Mendoza',
                'password' => Hash::make('admin123'),
                'rol' => 'professional',
                'telefono' => '+57 300 333 4455',
            ]
        );

        // Profesional 2 (Valeria Torres)
        $userProf2 = User::firstOrCreate(
            ['email' => 'valeria.torres@alpha.com'],
            [
                'organizacion_id' => $orgAlpha->id,
                'nombre' => 'Valeria Torres',
                'password' => Hash::make('admin123'),
                'rol' => 'professional',
                'telefono' => '+57 300 444 5566',
            ]
        );

        // Cliente registrado
        $userCliente = User::firstOrCreate(
            ['email' => 'cliente@ejemplo.com'],
            [
                'organizacion_id' => $orgAlpha->id,
                'nombre' => 'Mauricio Gómez',
                'password' => Hash::make('admin123'),
                'rol' => 'client',
                'telefono' => '+57 315 777 8899',
            ]
        );

        // Admin Nexus
        User::firstOrCreate(
            ['email' => 'admin@nexus.com'],
            [
                'organizacion_id' => $orgNexus->id,
                'nombre' => 'Directora Nexus',
                'password' => Hash::make('admin123'),
                'rol' => 'admin',
                'telefono' => '+57 310 555 6677',
            ]
        );

        // 4. Perfiles Profesionales
        $prof1 = Professional::firstOrCreate(
            ['email' => 'carlos.mendoza@alpha.com'],
            [
                'organizacion_id' => $orgAlpha->id,
                'user_id' => $userProf1->id,
                'nombre' => 'Carlos Mendoza',
                'telefono' => '+57 300 333 4455',
                'especialidad' => 'Finanzas Corporativas & Valoración',
                'titulo_profesional' => 'Magíster en Finanzas Cuantitativas',
                'biografia' => 'Más de 12 años de experiencia en banca de inversión, estructuración de capital y consultoría financiera estratégica para medianas y grandes empresas.',
                'is_active' => true,
            ]
        );

        $prof2 = Professional::firstOrCreate(
            ['email' => 'valeria.torres@alpha.com'],
            [
                'organizacion_id' => $orgAlpha->id,
                'user_id' => $userProf2->id,
                'nombre' => 'Valeria Torres',
                'telefono' => '+57 300 444 5566',
                'especialidad' => 'Estrategia Fiscal & Auditoría',
                'titulo_profesional' => 'Especialista en Derecho Tributario',
                'biografia' => 'Consultora tributaria certificada con trayectoria en optimización fiscal corporativa y cumplimiento normativo ante entidades regulatorias.',
                'is_active' => true,
            ]
        );

        // 5. Servicios de Consultoría en Alpha
        $serv1 = Service::firstOrCreate(
            ['nombre' => 'Diagnóstico Financiero Estratégico', 'organizacion_id' => $orgAlpha->id],
            [
                'descripcion' => 'Evaluación integral de estados financieros, liquidez, rentabilidad y estructura de endeudamiento con plan de acción correctivo.',
                'duracion_minutos' => 60,
                'precio' => 120.00,
                'modalidad' => 'virtual',
                'color' => '#2563EB',
                'is_active' => true,
            ]
        );

        $serv2 = Service::firstOrCreate(
            ['nombre' => 'Planificación Patrimonial y Tributaria', 'organizacion_id' => $orgAlpha->id],
            [
                'descripcion' => 'Diseño de estrategias para optimización de impuestos corporativos y protección de activos familiares y empresariales.',
                'duracion_minutos' => 90,
                'precio' => 180.00,
                'modalidad' => 'hibrida',
                'color' => '#7C3AED',
                'is_active' => true,
            ]
        );

        $serv3 = Service::firstOrCreate(
            ['nombre' => 'Auditoría Contable & Control Interno', 'organizacion_id' => $orgAlpha->id],
            [
                'descripcion' => 'Revisión técnica de procesos contables, conciliaciones y matrices de riesgo operativo para garantizar transparencia.',
                'duracion_minutos' => 45,
                'precio' => 95.00,
                'modalidad' => 'virtual',
                'color' => '#059669',
                'is_active' => true,
            ]
        );

        // Asociar servicios a profesionales
        $prof1->services()->syncWithoutDetaching([$serv1->id, $serv2->id]);
        $prof2->services()->syncWithoutDetaching([$serv2->id, $serv3->id]);

        // 6. Configurar Disponibilidad Semanal (Lunes a Viernes 08:00 a 17:00)
        foreach ([$prof1, $prof2] as $prof) {
            for ($day = 1; $day <= 5; $day++) {
                Availability::firstOrCreate(
                    [
                        'organizacion_id' => $orgAlpha->id,
                        'profesional_id' => $prof->id,
                        'dia_semana' => $day,
                    ],
                    [
                        'hora_inicio' => '08:00:00',
                        'hora_fin' => '17:00:00',
                        'intervalo_minutos' => 60,
                        'is_active' => true,
                    ]
                );
            }
        }

        // 7. Clientes en Alpha
        $cliente1 = Client::firstOrCreate(
            ['email' => 'cliente@ejemplo.com', 'organizacion_id' => $orgAlpha->id],
            [
                'user_id' => $userCliente->id,
                'nombre' => 'Mauricio Gómez',
                'telefono' => '+57 315 777 8899',
                'documento_identidad' => 'CC 1020304050',
                'notas' => 'Empresario del sector retail. Interesado en expansión de sucursales.',
            ]
        );

        $cliente2 = Client::firstOrCreate(
            ['email' => 'sofia.castillo@innovatech.com', 'organizacion_id' => $orgAlpha->id],
            [
                'nombre' => 'Sofía Castillo',
                'telefono' => '+57 318 444 3322',
                'documento_identidad' => 'NIT 900.123.456-7',
                'notas' => 'Gerente General en InnovaTech Solutions.',
            ]
        );

        $cliente3 = Client::firstOrCreate(
            ['email' => 'roberto.vargas@holding.co', 'organizacion_id' => $orgAlpha->id],
            [
                'nombre' => 'Roberto Vargas',
                'telefono' => '+57 312 999 1100',
                'documento_identidad' => 'CC 79888999',
                'notas' => 'Reestructuración de pasivos comerciales.',
            ]
        );

        // 8. Crear Citas de Prueba
        $today = Carbon::today();

        $citasData = [
            [
                'codigo_reserva' => 'CONS-ALPHA1',
                'organizacion_id' => $orgAlpha->id,
                'servicio_id' => $serv1->id,
                'profesional_id' => $prof1->id,
                'cliente_id' => $cliente1->id,
                'fecha' => $today->copy()->addDays(1)->toDateString(),
                'hora_inicio' => '09:00:00',
                'hora_fin' => '10:00:00',
                'estado' => 'confirmada',
                'modalidad' => 'virtual',
                'ubicacion_o_enlace' => 'https://meet.google.com/abc-defg-hij',
                'notas_cliente' => 'Revisión de flujo de caja proyectado para Q4.',
            ],
            [
                'codigo_reserva' => 'CONS-ALPHA2',
                'organizacion_id' => $orgAlpha->id,
                'servicio_id' => $serv2->id,
                'profesional_id' => $prof1->id,
                'cliente_id' => $cliente2->id,
                'fecha' => $today->copy()->addDays(2)->toDateString(),
                'hora_inicio' => '11:00:00',
                'hora_fin' => '12:30:00',
                'estado' => 'confirmada',
                'modalidad' => 'presencial',
                'ubicacion_o_enlace' => 'Oficina Central Alpha - Sala Ejecutiva B',
                'notas_cliente' => 'Planeación de holding empresarial y beneficios tributarios.',
            ],
            [
                'codigo_reserva' => 'CONS-ALPHA3',
                'organizacion_id' => $orgAlpha->id,
                'servicio_id' => $serv3->id,
                'profesional_id' => $prof2->id,
                'cliente_id' => $cliente3->id,
                'fecha' => $today->copy()->toDateString(),
                'hora_inicio' => '14:00:00',
                'hora_fin' => '14:45:00',
                'estado' => 'confirmada',
                'modalidad' => 'virtual',
                'ubicacion_o_enlace' => 'https://meet.google.com/xyz-uvwx-rst',
                'notas_cliente' => 'Revisión urgente de cierre fiscal y retenciones.',
            ],
            [
                'codigo_reserva' => 'CONS-ALPHA4',
                'organizacion_id' => $orgAlpha->id,
                'servicio_id' => $serv1->id,
                'profesional_id' => $prof1->id,
                'cliente_id' => $cliente1->id,
                'fecha' => $today->copy()->subDays(5)->toDateString(),
                'hora_inicio' => '10:00:00',
                'hora_fin' => '11:00:00',
                'estado' => 'realizada',
                'modalidad' => 'virtual',
                'ubicacion_o_enlace' => 'https://meet.google.com/past-meeting',
                'notas_internas' => 'Sesión completada con éxito. Se entregó informe financiero preliminar.',
            ],
        ];

        foreach ($citasData as $cData) {
            $cita = Appointment::firstOrCreate(
                ['codigo_reserva' => $cData['codigo_reserva']],
                $cData
            );

            AppointmentHistory::firstOrCreate(
                ['cita_id' => $cita->id, 'accion' => 'creada'],
                [
                    'organizacion_id' => $cita->organizacion_id,
                    'user_id' => $adminAlpha->id,
                    'descripcion' => 'Cita reservada en el sistema con código ' . $cita->codigo_reserva,
                    'datos_nuevos' => $cita->toArray(),
                ]
            );
        }

        // Las cuentas de prueba entran directo, sin pasar por la verificación de correo
        User::whereIn('email', [
            'superadmin@plataforma.com', 'admin@consultorias.com', 'admin@alpha.com', 'admin@nexus.com',
            'carlos.mendoza@alpha.com', 'valeria.torres@alpha.com', 'cliente@ejemplo.com',
        ])->whereNull('email_verified_at')->update(['email_verified_at' => now()]);
    }
}
