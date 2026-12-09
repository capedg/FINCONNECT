<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\Service;
use App\Models\User;
use App\Services\BookingService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PlatformHealthTest extends TestCase
{
    use RefreshDatabase;

    public function test_superadmin_sees_each_organization_health_ordered_by_urgency(): void
    {
        $small = Plan::create(['nombre' => 'Básico', 'slug' => 'basico', 'precio_mensual' => 30, 'max_usuarios' => 5, 'max_profesionales' => 1, 'max_servicios' => 5, 'max_citas_mes' => 2]);
        $big = Plan::create(['nombre' => 'Pro', 'slug' => 'pro', 'precio_mensual' => 100, 'max_usuarios' => 50, 'max_profesionales' => 20, 'max_servicios' => 50, 'max_citas_mes' => 500]);

        // Al límite: 1 de 1 consultores y 2 de 2 citas
        $full = Organization::create(['nombre' => 'Llena', 'slug' => 'llena', 'plan_id' => $small->id, 'is_active' => true]);
        $pro = Professional::create(['organizacion_id' => $full->id, 'nombre' => 'Ana', 'email' => 'ana@test.com', 'especialidad' => 'Finanzas']);
        $service = Service::create(['organizacion_id' => $full->id, 'nombre' => 'Asesoría', 'duracion_minutos' => 60, 'precio' => 100, 'modalidad' => 'virtual']);
        foreach (['09:00', '11:00'] as $i => $hour) {
            app(BookingService::class)->bookAppointment([
                'profesional_id' => $pro->id, 'servicio_id' => $service->id, 'fecha' => Carbon::tomorrow()->toDateString(), 'hora_inicio' => $hour,
                'cliente' => ['nombre' => 'Cliente', 'email' => "c{$i}@test.com"],
            ]);
        }

        // Sin consultores: no puede recibir reservas
        Organization::create(['nombre' => 'Vacía', 'slug' => 'vacia', 'plan_id' => $big->id, 'is_active' => true]);
        // Inactiva: no suma al ingreso mensual
        Organization::create(['nombre' => 'Apagada', 'slug' => 'apagada', 'plan_id' => $big->id, 'is_active' => false]);

        $superadmin = User::factory()->create(['rol' => 'superadmin', 'organizacion_id' => null]);

        $this->actingAs($superadmin)->get(route('dashboard'))
            ->assertInertia(fn ($page) => $page
                ->component('Dashboard')
                ->where('role', 'superadmin')
                ->where('health.kpis.activeOrgs', 2)
                ->where('health.kpis.mrr', 130)
                ->where('health.kpis.nearLimit', 1)
                ->where('health.organizations.0.name', 'Llena')
                ->where('health.organizations.0.status', 'limit')
                ->where('health.organizations.0.usage.appointments.pct', 100)
                ->where('health.organizations.1.status', 'setup')
                ->where('health.organizations.2.status', 'inactive')
                ->has('health.attention', 2)
                ->has('metrics'));
    }
}
