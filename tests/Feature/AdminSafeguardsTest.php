<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminSafeguardsTest extends TestCase
{
    use RefreshDatabase;

    private Organization $org;

    protected function setUp(): void
    {
        parent::setUp();
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 50, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        $this->org = Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);
    }

    private function admin(): User
    {
        return User::factory()->create(['rol' => 'admin', 'organizacion_id' => $this->org->id]);
    }

    public function test_the_only_admin_cannot_delete_their_own_account(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->delete('/profile', ['password' => 'password'])->assertSessionHasErrors('account');

        $this->assertModelExists($admin);
    }

    public function test_an_admin_can_delete_their_account_when_another_admin_exists(): void
    {
        $admin = $this->admin();
        $this->admin();

        $this->actingAs($admin)->delete('/profile', ['password' => 'password'])->assertSessionHasNoErrors();

        $this->assertModelMissing($admin);
    }

    public function test_the_only_admin_cannot_be_demoted(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->put(route('admin.users.update', $admin), ['nombre' => $admin->nombre, 'email' => $admin->email, 'rol' => 'professional'])
            ->assertSessionHasErrors('rol');

        $this->assertSame('admin', $admin->fresh()->rol);
    }

    public function test_superadmin_cannot_delete_the_last_admin_of_an_organization(): void
    {
        $admin = $this->admin();
        $super = User::factory()->create(['rol' => 'superadmin']);

        $this->actingAs($super)->delete(route('admin.users.destroy', $admin))->assertSessionHas('error');

        $this->assertModelExists($admin);
    }

    public function test_an_org_admin_cannot_create_or_become_a_superadmin(): void
    {
        $admin = $this->admin();
        $this->admin();

        $this->actingAs($admin)
            ->post(route('admin.users.store'), [
                'nombre' => 'Intruso', 'email' => 'intruso@test.com', 'password' => 'password123',
                'password_confirmation' => 'password123', 'rol' => 'superadmin',
            ])
            ->assertSessionHasErrors('rol');
        $this->assertDatabaseMissing('usuarios', ['email' => 'intruso@test.com']);

        $this->actingAs($admin)
            ->put(route('admin.users.update', $admin), ['nombre' => $admin->nombre, 'email' => $admin->email, 'rol' => 'superadmin'])
            ->assertSessionHasErrors('rol');
        $this->assertSame('admin', $admin->fresh()->rol);
    }

    public function test_the_last_superadmin_cannot_delete_their_account(): void
    {
        $super = User::factory()->create(['rol' => 'superadmin']);

        $this->actingAs($super)->delete('/profile', ['password' => 'password'])->assertSessionHasErrors('account');

        $this->assertModelExists($super);
    }
}
