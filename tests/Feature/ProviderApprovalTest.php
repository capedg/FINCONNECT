<?php

namespace Tests\Feature;

use App\Mail\ProviderStatusMail;
use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ProviderApprovalTest extends TestCase
{
    use RefreshDatabase;

    private User $super;
    private Organization $pending;
    private User $owner;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $plan = Plan::create(['nombre' => 'Básico', 'slug' => 'basico', 'precio_mensual' => 29, 'max_usuarios' => 5, 'max_profesionales' => 2, 'max_servicios' => 5, 'max_citas_mes' => 100, 'is_active' => true]);
        $this->super = User::factory()->create(['rol' => 'superadmin']);

        $this->pending = Organization::create(['nombre' => 'Laura Gómez', 'slug' => 'laura-gomez', 'tipo' => 'independiente', 'documento' => '1020304050', 'plan_id' => $plan->id, 'is_active' => true]);
        $this->pending->estado_aprobacion = Organization::PENDIENTE;
        $this->pending->save();
        $this->owner = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $this->pending->id, 'email' => 'laura@test.com']);
    }

    public function test_the_superadmin_sees_pending_requests(): void
    {
        $this->actingAs($this->super)->get(route('superadmin.requests.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('SuperAdmin/Requests/Index')
                ->where('counts.pendiente', 1)
                ->has('requests', 1)
                ->where('requests.0.responsable.email', 'laura@test.com'));
    }

    public function test_approving_publishes_the_provider_and_notifies_it(): void
    {
        $this->get('/reservar/laura-gomez')->assertNotFound();

        $this->actingAs($this->super)->post(route('superadmin.requests.approve', $this->pending))->assertSessionHasNoErrors();

        $org = $this->pending->fresh();
        $this->assertSame(Organization::APROBADA, $org->estado_aprobacion);
        $this->assertSame($this->super->id, $org->aprobada_por);
        $this->assertNotNull($org->aprobada_at);
        Mail::assertSent(ProviderStatusMail::class, fn ($m) => $m->status === 'aprobada' && $m->hasTo('laura@test.com'));
        $this->assertSame($org->id, ActivityLog::where('accion', 'aprobado')->value('organizacion_id'));

        auth()->logout();
        $this->get('/reservar/laura-gomez')->assertOk();
    }

    public function test_rejecting_needs_a_reason_and_sends_it(): void
    {
        $this->actingAs($this->super)->post(route('superadmin.requests.reject', $this->pending), ['motivo' => ''])
            ->assertSessionHasErrors('motivo');

        $this->actingAs($this->super)->post(route('superadmin.requests.reject', $this->pending), ['motivo' => 'La cédula no coincide con el nombre.'])
            ->assertSessionHasNoErrors();

        $org = $this->pending->fresh();
        $this->assertSame(Organization::RECHAZADA, $org->estado_aprobacion);
        $this->assertSame('La cédula no coincide con el nombre.', $org->motivo_rechazo);
        Mail::assertSent(ProviderStatusMail::class, fn ($m) => $m->status === 'rechazada');
        $this->get('/reservar/laura-gomez')->assertNotFound();
    }

    public function test_only_the_superadmin_can_decide(): void
    {
        $this->actingAs($this->owner)->post(route('superadmin.requests.approve', $this->pending))->assertForbidden();
        $this->assertSame(Organization::PENDIENTE, $this->pending->fresh()->estado_aprobacion);
        Mail::assertNothingSent();
    }

    public function test_the_dashboard_warns_about_pending_requests(): void
    {
        $this->actingAs($this->super)->get('/dashboard')
            ->assertInertia(fn ($page) => $page->where('health.attention.0.href', route('superadmin.requests.index'))
                ->where('pendingRequests', 1));
    }

    public function test_registering_sends_the_received_email(): void
    {
        $plan = Plan::firstOrFail();
        auth()->logout();
        $this->post(route('provider.register'), [
            'tipo' => 'independiente', 'nombre' => 'Pedro Díaz', 'especialidad' => 'Impuestos', 'plan_id' => $plan->id,
            'documento' => '99887766', 'telefono' => '3001112233', 'ciudad' => 'Cali', 'email' => 'pedro@test.com',
            'password' => 'clave-segura-1', 'password_confirmation' => 'clave-segura-1', 'acepta_terminos' => true,
        ])->assertSessionHasNoErrors();

        Mail::assertSent(ProviderStatusMail::class, fn ($m) => $m->status === 'recibida' && $m->hasTo('pedro@test.com'));
    }
}
