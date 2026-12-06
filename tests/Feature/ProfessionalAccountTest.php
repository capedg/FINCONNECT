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

class ProfessionalAccountTest extends TestCase
{
    use RefreshDatabase;

    private Organization $org;
    private Organization $other;
    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        $this->org = Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);
        $this->other = Organization::create(['nombre' => 'Otra', 'slug' => 'otra', 'plan_id' => $plan->id, 'is_active' => true]);
        $this->admin = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $this->org->id]);
    }

    private function payload(array $overrides = []): array
    {
        return array_merge(['nombre' => 'Ana Ruiz', 'email' => 'ana@test.com', 'especialidad' => 'Finanzas', 'is_active' => true, 'service_ids' => []], $overrides);
    }

    public function test_creating_an_account_requires_a_password(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.professionals.store'), $this->payload(['create_user_account' => true]))
            ->assertSessionHasErrors('password');

        $this->assertNull(User::where('email', 'ana@test.com')->first());
    }

    public function test_new_account_is_verified_and_uses_the_given_password(): void
    {
        $this->actingAs($this->admin)
            ->post(route('admin.professionals.store'), $this->payload(['create_user_account' => true, 'password' => 'clave-segura-1']))
            ->assertSessionHasNoErrors();

        $user = User::where('email', 'ana@test.com')->firstOrFail();
        $this->assertTrue($user->hasVerifiedEmail());
        $this->assertSame('professional', $user->rol);
        $this->assertTrue(password_verify('clave-segura-1', $user->password));
        $this->assertSame($user->id, Professional::where('email', 'ana@test.com')->value('user_id'));
    }

    public function test_an_email_from_another_organization_is_never_linked(): void
    {
        User::factory()->create(['email' => 'ana@test.com', 'rol' => 'admin', 'organizacion_id' => $this->other->id]);

        $this->actingAs($this->admin)
            ->post(route('admin.professionals.store'), $this->payload(['create_user_account' => true, 'password' => 'clave-segura-1']))
            ->assertSessionHasErrors('email');

        $this->assertSame(0, Professional::withoutGlobalScopes()->where('email', 'ana@test.com')->count());
    }

    public function test_calendar_returns_the_visible_range_as_json(): void
    {
        $pro = Professional::create(['organizacion_id' => $this->org->id, 'nombre' => 'Ana', 'email' => 'ana@test.com', 'especialidad' => 'Finanzas']);
        $service = Service::create(['organizacion_id' => $this->org->id, 'nombre' => 'Asesoría', 'duracion_minutos' => 60, 'precio' => 100, 'modalidad' => 'virtual']);
        $date = Carbon::today()->addMonth()->startOfMonth()->addDays(2);
        app(BookingService::class)->bookAppointment([
            'profesional_id' => $pro->id, 'servicio_id' => $service->id, 'fecha' => $date->toDateString(), 'hora_inicio' => '09:00',
            'cliente' => ['nombre' => 'Cliente', 'email' => 'c@test.com'],
        ]);

        $this->actingAs($this->admin)
            ->getJson(route('admin.appointments.calendar', ['start' => $date->copy()->subDays(3)->toDateString(), 'end' => $date->copy()->addDays(3)->toDateString()]))
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.start', $date->toDateString() . 'T09:00')
            ->assertJsonPath('0.extendedProps.professional', 'Ana');
    }
}
