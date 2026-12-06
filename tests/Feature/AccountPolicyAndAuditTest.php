<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AccountPolicyAndAuditTest extends TestCase
{
    use RefreshDatabase;

    private function org(string $slug = 'org'): Organization
    {
        $plan = Plan::firstOrCreate(['slug' => 'plan'], ['nombre' => 'Plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        return Organization::create(['nombre' => ucfirst($slug), 'slug' => $slug, 'plan_id' => $plan->id, 'is_active' => true]);
    }

    public function test_public_registration_cannot_create_a_professional(): void
    {
        $this->post('/register', [
            'nombre' => 'Falso', 'email' => 'falso@test.com', 'rol' => 'professional', 'especialidad' => 'X',
            'password' => 'clave-segura-1', 'password_confirmation' => 'clave-segura-1',
        ])->assertSessionHasErrors('rol');

        $this->assertGuest();
        $this->assertDatabaseMissing('usuarios', ['email' => 'falso@test.com']);
    }

    public function test_registration_always_creates_a_client(): void
    {
        $this->post('/register', [
            'nombre' => 'Ana', 'email' => 'ana@test.com',
            'password' => 'clave-segura-1', 'password_confirmation' => 'clave-segura-1',
        ]);

        $this->assertSame('client', User::where('email', 'ana@test.com')->value('rol'));
    }

    public function test_passwords_need_letters_and_numbers(): void
    {
        foreach (['solotexto', '12345678', 'corta1'] as $weak) {
            $this->post('/register', [
                'nombre' => 'Ana', 'email' => "{$weak}@test.com", 'password' => $weak, 'password_confirmation' => $weak,
            ])->assertSessionHasErrors('password');
        }
    }

    public function test_team_changes_are_recorded_and_visible_only_to_their_organization(): void
    {
        $org = $this->org();
        $admin = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $org->id]);

        $this->actingAs($admin)->post(route('admin.professionals.store'), [
            'nombre' => 'Ana Ruiz', 'email' => 'ana@test.com', 'especialidad' => 'Finanzas', 'is_active' => true, 'service_ids' => [],
        ])->assertSessionHasNoErrors();

        $pro = Professional::where('email', 'ana@test.com')->firstOrFail();
        $this->actingAs($admin)->delete(route('admin.professionals.destroy', $pro));

        $this->assertSame(['creado', 'eliminado'], ActivityLog::orderBy('id')->pluck('accion')->all());
        $this->assertSame($admin->id, ActivityLog::first()->user_id);

        $this->actingAs($admin)->get(route('admin.activity.index', ['tipo' => 'equipo']))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('Admin/Activity/Index')->has('entries', 2));

        $other = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $this->org('otra')->id]);
        $this->actingAs($other)->get(route('admin.activity.index'))
            ->assertInertia(fn ($page) => $page->has('entries', 0));
    }
}
