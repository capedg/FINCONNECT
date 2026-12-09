<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\Plan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_responses_carry_security_headers(): void
    {
        $this->get('/')
            ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    }

    public function test_public_booking_rejects_a_malformed_time(): void
    {
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);

        $this->post(route('booking.store', 'org'), ['hora_inicio' => "09:00' OR 1=1 --"])
            ->assertSessionHasErrors('hora_inicio');
    }

    public function test_public_booking_is_rate_limited(): void
    {
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);

        for ($i = 0; $i < 10; $i++) {
            $this->post(route('booking.store', 'org'), []);
        }

        $this->post(route('booking.store', 'org'), [])->assertStatus(429);
    }

    public function test_search_treats_like_wildcards_as_text(): void
    {
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        $org = Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);
        $admin = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $org->id]);

        $this->actingAs($admin)->get(route('admin.appointments.index', ['search' => "%' OR '1'='1"]))->assertOk();
    }
}
