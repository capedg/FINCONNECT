<?php

namespace Tests\Feature;

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Appointment;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\Service;
use App\Models\User;
use App\Services\BookingService;
use App\Support\Tenant;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TenantIsolationTest extends TestCase
{
    use RefreshDatabase;

    private array $a;
    private array $b;

    protected function setUp(): void
    {
        parent::setUp();

        $plan = Plan::create([
            'nombre' => 'Plan', 'slug' => 'plan',
            'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100,
        ]);

        $this->a = $this->makeTenant($plan, 'org-a', '09:00:00');
        $this->b = $this->makeTenant($plan, 'org-b', '10:00:00');
    }

    private function makeTenant(Plan $plan, string $slug, string $hour): array
    {
        $org = Organization::create(['nombre' => strtoupper($slug), 'slug' => $slug, 'plan_id' => $plan->id, 'is_active' => true]);
        $pro = Professional::create(['organizacion_id' => $org->id, 'nombre' => "Pro $slug", 'email' => "pro@$slug.test", 'especialidad' => 'Finanzas']);
        $service = Service::create(['organizacion_id' => $org->id, 'nombre' => "Servicio $slug", 'duracion_minutos' => 60, 'precio' => 100, 'modalidad' => 'virtual']);
        $appointment = app(BookingService::class)->bookAppointment([
            'profesional_id' => $pro->id,
            'servicio_id' => $service->id,
            'fecha' => Carbon::tomorrow()->toDateString(),
            'hora_inicio' => $hour,
            'cliente' => ['nombre' => "Cliente $slug", 'email' => "cliente@$slug.test"],
        ]);
        $admin = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $org->id]);

        return compact('org', 'pro', 'service', 'appointment', 'admin');
    }

    private function inertiaHeaders(): array
    {
        return ['X-Inertia' => 'true', 'X-Inertia-Version' => (string) app(HandleInertiaRequests::class)->version(request())];
    }

    public function test_admin_only_sees_their_own_organization(): void
    {
        $this->actingAs($this->a['admin']);

        $this->assertSame([$this->a['appointment']->id], Appointment::pluck('id')->all());
        $this->assertSame([$this->a['service']->id], Service::pluck('id')->all());
        $this->assertNull(Appointment::find($this->b['appointment']->id));
    }

    public function test_professional_only_sees_their_own_organization(): void
    {
        $user = User::factory()->create(['rol' => 'professional', 'organizacion_id' => $this->b['org']->id]);
        $this->actingAs($user);

        $this->assertSame([$this->b['appointment']->id], Appointment::pluck('id')->all());
    }

    public function test_admin_or_professional_without_organization_sees_nothing(): void
    {
        foreach (['admin', 'professional'] as $rol) {
            $this->actingAs(User::factory()->create(['rol' => $rol, 'organizacion_id' => null]));

            $this->assertSame(0, Appointment::count(), "$rol sin organización no debe ver citas");
            $this->assertSame(0, Professional::count(), "$rol sin organización no debe ver profesionales");
        }
    }

    public function test_superadmin_sees_every_organization(): void
    {
        $this->actingAs(User::factory()->create(['rol' => 'superadmin']));

        $this->assertSame(2, Appointment::count());
    }

    public function test_admin_cannot_act_on_another_organizations_appointment(): void
    {
        $foreign = $this->b['appointment'];

        $this->actingAs($this->a['admin'])
            ->post(route('admin.appointments.cancel', $foreign->id), ['motivo' => 'intento'])
            ->assertNotFound();

        $this->assertNotSame('cancelada', Appointment::withoutGlobalScope('tenant')->find($foreign->id)->estado);
    }

    public function test_new_records_inherit_the_users_organization(): void
    {
        $this->actingAs($this->a['admin']);

        $service = Service::create(['nombre' => 'Nuevo', 'duracion_minutos' => 30, 'precio' => 50, 'modalidad' => 'virtual']);

        $this->assertSame($this->a['org']->id, $service->organizacion_id);
    }

    public function test_public_portal_rejects_professionals_from_another_organization(): void
    {
        $before = Appointment::withoutGlobalScope('tenant')->count();

        $this->post(route('booking.store', 'org-a'), [
            'servicio_id' => $this->a['service']->id,
            'profesional_id' => $this->b['pro']->id,
            'fecha' => Carbon::tomorrow()->toDateString(),
            'hora_inicio' => '15:00',
            'modalidad' => 'virtual',
            'nombre' => 'Intruso',
            'email' => 'intruso@test.com',
        ])->assertSessionHasErrors('profesional_id');

        $this->assertSame($before, Appointment::withoutGlobalScope('tenant')->count());
    }

    public function test_logged_in_admin_sees_the_portal_of_another_organization(): void
    {
        $response = $this->actingAs($this->a['admin'])->get(route('booking.show', 'org-b'), $this->inertiaHeaders());

        $response->assertOk();
        $this->assertSame([$this->b['service']->id], array_column($response->json('props.services'), 'id'));
    }

    public function test_public_portal_does_not_leak_its_tenant_to_later_code(): void
    {
        $this->get(route('booking.show', 'org-a'))->assertOk();

        $this->assertNull(Tenant::forcedId());
    }

    public function test_landing_lists_services_of_every_organization_for_logged_in_admins(): void
    {
        $response = $this->actingAs($this->a['admin'])->get('/', $this->inertiaHeaders());

        $servicesPerOrg = collect($response->json('props.organizations'))->mapWithKeys(fn ($o) => [$o['slug'] => count($o['services'])]);
        $this->assertSame(['org-a' => 1, 'org-b' => 1], $servicesPerOrg->sortKeys()->all());
    }
}
