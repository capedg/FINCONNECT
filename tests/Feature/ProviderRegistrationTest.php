<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProviderRegistrationTest extends TestCase
{
    use RefreshDatabase;

    private Plan $plan;

    protected function setUp(): void
    {
        parent::setUp();
        $this->plan = Plan::create(['nombre' => 'Básico', 'slug' => 'basico', 'precio_mensual' => 29, 'max_usuarios' => 5, 'max_profesionales' => 2, 'max_servicios' => 5, 'max_citas_mes' => 100, 'is_active' => true]);
    }

    private function account(array $overrides = []): array
    {
        return array_merge([
            'plan_id' => $this->plan->id,
            'documento' => '1020304050',
            'telefono' => '+57 300 111 2233',
            'ciudad' => 'Bogotá',
            'email' => 'nuevo@prestador.com',
            'password' => 'clave-segura-1',
            'password_confirmation' => 'clave-segura-1',
            'acepta_terminos' => true,
        ], $overrides);
    }

    public function test_the_registration_page_lists_the_active_plans(): void
    {
        $this->get(route('provider.register'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Auth/ProviderRegister')->has('plans', 1));
    }

    public function test_an_independent_consultant_gets_a_pending_one_person_organization(): void
    {
        $this->post(route('provider.register'), $this->account([
            'tipo' => 'independiente', 'nombre' => 'Laura Gómez', 'especialidad' => 'Planeación tributaria',
        ]))->assertRedirect(route('dashboard'));

        $org = Organization::firstOrFail();
        $user = User::where('email', 'nuevo@prestador.com')->firstOrFail();

        $this->assertSame('independiente', $org->tipo);
        $this->assertSame(Organization::PENDIENTE, $org->estado_aprobacion);
        $this->assertSame('Laura Gómez', $org->nombre);
        $this->assertSame('admin', $user->rol);
        $this->assertSame($org->id, $user->organizacion_id);
        $this->assertSame($user->id, Professional::withoutGlobalScopes()->where('organizacion_id', $org->id)->value('user_id'));
        $this->assertAuthenticatedAs($user);
    }

    public function test_a_company_needs_its_business_data_and_has_no_professional_yet(): void
    {
        $this->post(route('provider.register'), $this->account(['tipo' => 'empresa', 'nombre' => 'Ana Ruiz']))
            ->assertSessionHasErrors(['nombre_organizacion', 'sector', 'tamano_equipo']);

        $this->post(route('provider.register'), $this->account([
            'tipo' => 'empresa', 'nombre' => 'Ana Ruiz', 'nombre_organizacion' => 'Andes Consultores SAS',
            'documento' => '900123456-7', 'sector' => 'Finanzas', 'tamano_equipo' => 6,
        ]))->assertSessionHasNoErrors();

        $org = Organization::where('nombre', 'Andes Consultores SAS')->firstOrFail();
        $this->assertSame('empresa', $org->tipo);
        $this->assertSame('andes-consultores-sas', $org->slug);
        $this->assertSame(0, Professional::withoutGlobalScopes()->where('organizacion_id', $org->id)->count());
    }

    public function test_the_approval_state_cannot_be_forced_from_the_form(): void
    {
        $this->post(route('provider.register'), $this->account([
            'tipo' => 'independiente', 'nombre' => 'Laura Gómez', 'especialidad' => 'Impuestos',
            'estado_aprobacion' => 'aprobada',
        ]));

        $this->assertSame(Organization::PENDIENTE, Organization::firstOrFail()->estado_aprobacion);
    }

    public function test_a_pending_provider_is_not_published(): void
    {
        $pending = Organization::create(['nombre' => 'Pendiente', 'slug' => 'pendiente', 'plan_id' => $this->plan->id, 'is_active' => true]);
        $pending->estado_aprobacion = Organization::PENDIENTE;
        $pending->save();

        $this->get('/reservar/pendiente')->assertNotFound();
        $this->get('/')->assertInertia(fn ($page) => $page->has('organizations', 0));
    }

    public function test_existing_organizations_stay_approved(): void
    {
        Organization::create(['nombre' => 'Antigua', 'slug' => 'antigua', 'plan_id' => $this->plan->id, 'is_active' => true]);

        $this->assertTrue(Organization::firstOrFail()->fresh()->isApproved());
        $this->get('/reservar/antigua')->assertOk();
    }
}
