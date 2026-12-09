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

class ClientExploreTest extends TestCase
{
    use RefreshDatabase;

    private Plan $plan;
    private User $client;

    protected function setUp(): void
    {
        parent::setUp();
        $this->plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'precio_mensual' => 29, 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100, 'is_active' => true]);
        $this->client = User::factory()->create(['rol' => 'client', 'email' => 'cliente@test.com']);
    }

    private function org(string $slug, string $estado = Organization::APROBADA, bool $withService = true): Organization
    {
        $org = Organization::create(['nombre' => ucfirst($slug), 'slug' => $slug, 'tipo' => 'independiente', 'plan_id' => $this->plan->id, 'is_active' => true]);
        $org->estado_aprobacion = $estado;
        $org->save();
        if ($withService) {
            Service::create(['organizacion_id' => $org->id, 'nombre' => "Asesoría {$slug}", 'duracion_minutos' => 60, 'precio' => 100, 'modalidad' => 'virtual', 'is_active' => true]);
        }

        return $org;
    }

    public function test_the_client_only_sees_approved_providers_with_services(): void
    {
        $this->org('aprobada');
        $this->org('pendiente', Organization::PENDIENTE);
        $this->org('rechazada', Organization::RECHAZADA);
        $this->org('vacia', Organization::APROBADA, false);

        $this->actingAs($this->client)->get(route('client.explore'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Client/Explore')
                ->has('organizations', 1)
                ->where('organizations.0.slug', 'aprobada')
                ->where('organizations.0.servicios.0.nombre', 'Asesoría aprobada'));
    }

    public function test_a_client_without_appointments_lands_on_explore(): void
    {
        $this->actingAs($this->client)->get('/dashboard')->assertRedirect(route('client.explore'));
    }

    public function test_a_client_with_appointments_lands_on_their_appointments(): void
    {
        $org = $this->org('aprobada');
        $pro = Professional::create(['organizacion_id' => $org->id, 'nombre' => 'Ana', 'email' => 'ana@test.com', 'especialidad' => 'Finanzas']);
        app(BookingService::class)->bookAppointment([
            'profesional_id' => $pro->id, 'servicio_id' => Service::firstOrFail()->id,
            'fecha' => Carbon::today()->addDays(3)->toDateString(), 'hora_inicio' => '09:00',
            'cliente' => ['nombre' => 'Cliente', 'email' => 'cliente@test.com'],
        ]);

        $this->actingAs($this->client)->get('/dashboard')->assertRedirect(route('client.appointments'));
    }

    public function test_only_clients_can_open_the_explorer_menu_route(): void
    {
        $professional = User::factory()->create(['rol' => 'professional']);
        $this->actingAs($professional)->get(route('client.explore'))->assertRedirect(route('professional.agenda'));
    }
}
