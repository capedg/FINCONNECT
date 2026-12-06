<?php

namespace Tests\Feature;

use App\Mail\ProviderStatusMail;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\User;
use App\Services\PlatformHealth;
use App\Services\PlatformMetrics;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/** Correcciones del reporte de QA sobre prestadores y aprobación. */
class QaFixesTest extends TestCase
{
    use RefreshDatabase;

    private Plan $plan;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $this->plan = Plan::create(['nombre' => 'Básico', 'slug' => 'basico', 'precio_mensual' => 50, 'max_usuarios' => 5, 'max_profesionales' => 2, 'max_servicios' => 5, 'max_citas_mes' => 100, 'is_active' => true]);
    }

    private function org(string $slug, string $estado): Organization
    {
        $org = Organization::create(['nombre' => ucfirst($slug), 'slug' => $slug, 'plan_id' => $this->plan->id, 'is_active' => true, 'documento' => "doc-{$slug}"]);
        $org->estado_aprobacion = $estado;
        $org->save();

        return $org;
    }

    private function register(array $overrides = [])
    {
        return $this->post(route('provider.register'), array_merge([
            'tipo' => 'independiente', 'nombre' => 'Laura Gómez', 'especialidad' => 'Impuestos', 'plan_id' => $this->plan->id,
            'documento' => '1020304050', 'telefono' => '3001112233', 'ciudad' => 'Bogotá', 'email' => 'laura@test.com',
            'password' => 'clave-segura-1', 'password_confirmation' => 'clave-segura-1', 'acepta_terminos' => true,
        ], $overrides));
    }

    // LG-2
    public function test_revenue_and_active_organizations_only_count_approved_accounts(): void
    {
        $this->org('aprobada', Organization::APROBADA);
        $this->org('pendiente', Organization::PENDIENTE);
        $this->org('rechazada', Organization::RECHAZADA);

        $metrics = app(PlatformMetrics::class)->build();

        $this->assertEquals(50, collect($metrics['monthly'])->last()['ingresos']);
        $this->assertSame(1, (int) collect($metrics['monthly'])->sum('nuevas'));
    }

    // LG-3
    public function test_pending_accounts_are_only_reported_once_as_requests(): void
    {
        $this->org('pendiente', Organization::PENDIENTE);

        $health = app(PlatformHealth::class)->build();

        $this->assertCount(1, $health['attention']);
        $this->assertStringContainsString('espera aprobación', $health['attention'][0]['text']);
        $this->assertSame([], $health['organizations']);
        $this->assertSame(0, $health['kpis']['totalOrgs']);
    }

    // VAL-1
    public function test_an_email_with_capitals_is_normalized_instead_of_rejected(): void
    {
        $this->register(['email' => '  Laura.Gomez@Test.COM '])->assertSessionHasNoErrors();

        $this->assertTrue(User::where('email', 'laura.gomez@test.com')->exists());
    }

    // VAL-2
    public function test_the_same_document_cannot_register_twice(): void
    {
        $this->register()->assertSessionHasNoErrors();
        auth()->logout();

        $this->register(['email' => 'otra@test.com'])->assertSessionHasErrors('documento');
    }

    // UX-1
    public function test_a_rejected_account_can_ask_for_a_new_review(): void
    {
        $org = $this->org('rechazada', Organization::RECHAZADA);
        $org->motivo_rechazo = 'Falta el NIT.';
        $org->save();
        $owner = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $org->id]);

        $this->actingAs($owner)->post(route('admin.account.resubmit'))->assertSessionHasNoErrors();

        $org->refresh();
        $this->assertSame(Organization::PENDIENTE, $org->estado_aprobacion);
        $this->assertNull($org->motivo_rechazo);
        Mail::assertSent(ProviderStatusMail::class, fn ($m) => $m->status === 'recibida');
    }

    public function test_an_approved_account_cannot_reset_itself_to_pending(): void
    {
        $org = $this->org('aprobada', Organization::APROBADA);
        $owner = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $org->id]);

        $this->actingAs($owner)->post(route('admin.account.resubmit'))->assertSessionHas('error');
        $this->assertSame(Organization::APROBADA, $org->fresh()->estado_aprobacion);
    }
}
