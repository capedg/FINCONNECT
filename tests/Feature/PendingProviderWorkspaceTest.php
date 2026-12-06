<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/**
 * Lo que aprueba el superadmin es la cuenta: mientras está pendiente, el consultor trabaja en privado
 * (servicios, disponibilidad y citas) y nada de eso se publica hasta la aprobación.
 */
class PendingProviderWorkspaceTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;
    private Organization $org;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $plan = Plan::create(['nombre' => 'Básico', 'slug' => 'basico', 'precio_mensual' => 29, 'max_usuarios' => 5, 'max_profesionales' => 2, 'max_servicios' => 5, 'max_citas_mes' => 100, 'is_active' => true]);

        $this->post(route('provider.register'), [
            'tipo' => 'independiente', 'nombre' => 'Laura Gómez', 'especialidad' => 'Impuestos', 'plan_id' => $plan->id,
            'documento' => '1020304050', 'telefono' => '3001112233', 'ciudad' => 'Bogotá', 'email' => 'laura@test.com',
            'password' => 'clave-segura-1', 'password_confirmation' => 'clave-segura-1', 'acepta_terminos' => true,
        ])->assertSessionHasNoErrors();

        $this->owner = User::where('email', 'laura@test.com')->firstOrFail();
        $this->owner->markEmailAsVerified();
        $this->org = $this->owner->organization;
    }

    public function test_a_pending_consultant_works_privately_and_publishes_only_after_approval(): void
    {
        $this->assertSame(Organization::PENDIENTE, $this->org->estado_aprobacion);
        $pro = Professional::withoutGlobalScopes()->where('user_id', $this->owner->id)->firstOrFail();

        // 1. Crea su servicio
        $this->actingAs($this->owner)->post(route('admin.services.store'), [
            'nombre' => 'Asesoría tributaria', 'duracion_minutos' => 60, 'precio' => 120, 'modalidad' => 'virtual',
            'is_active' => true, 'professional_ids' => [$pro->id],
        ])->assertSessionHasNoErrors();
        $service = Service::withoutGlobalScopes()->where('organizacion_id', $this->org->id)->firstOrFail();

        // 2. Abre su disponibilidad desde "Mi disponibilidad", sin elegir consultor
        $monday = Carbon::today()->next(Carbon::MONDAY);
        $this->actingAs($this->owner)->postJson(route('availability.calendar.slots.store'), [
            'dia_semana' => 1, 'hora_inicio' => '09:00', 'hora_fin' => '12:00',
        ])->assertCreated();

        // 3. Agenda una cita a mano para un cliente propio
        $this->actingAs($this->owner)->post(route('admin.appointments.store'), [
            'profesional_id' => $pro->id, 'servicio_id' => $service->id, 'fecha' => $monday->toDateString(),
            'hora_inicio' => '09:00', 'modalidad' => 'virtual', 'cliente_nombre' => 'Cliente propio', 'cliente_email' => 'propio@test.com',
        ])->assertSessionHasNoErrors();
        $this->assertSame(1, Appointment::withoutGlobalScopes()->where('organizacion_id', $this->org->id)->count());

        // 4. Nada de eso es público todavía
        auth()->logout();
        $this->get("/reservar/{$this->org->slug}")->assertNotFound();
        $this->getJson("/reservar/{$this->org->slug}/slots?profesional_id={$pro->id}&servicio_id={$service->id}&fecha={$monday->toDateString()}")->assertNotFound();
        $this->get('/')->assertInertia(fn ($page) => $page->has('organizations', 0));
        $client = User::factory()->create(['rol' => 'client']);
        $this->actingAs($client)->get(route('client.explore'))->assertInertia(fn ($page) => $page->has('organizations', 0));

        // 5. El superadmin aprueba la cuenta: todo lo configurado se publica tal cual
        $super = User::factory()->create(['rol' => 'superadmin']);
        $this->actingAs($super)->post(route('superadmin.requests.approve', $this->org))->assertSessionHasNoErrors();

        auth()->logout();
        $this->get("/reservar/{$this->org->slug}")->assertOk();
        $this->actingAs($client)->get(route('client.explore'))
            ->assertInertia(fn ($page) => $page->has('organizations', 1)->where('organizations.0.servicios.0.nombre', 'Asesoría tributaria'));
    }
}
