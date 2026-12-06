<?php

namespace Tests\Feature;

use App\Models\Availability;
use App\Models\AvailabilityBlock;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AvailabilityCalendarTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Professional $pro;
    private Professional $colleague;

    protected function setUp(): void
    {
        parent::setUp();
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        $org = Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);
        $this->user = User::factory()->create(['rol' => 'professional', 'organizacion_id' => $org->id]);
        $this->pro = Professional::create(['organizacion_id' => $org->id, 'user_id' => $this->user->id, 'nombre' => 'Pro', 'email' => $this->user->email, 'especialidad' => 'Finanzas']);
        $this->colleague = Professional::create(['organizacion_id' => $org->id, 'nombre' => 'Colega', 'email' => 'colega@test.com', 'especialidad' => 'Legal']);
    }

    public function test_professional_creates_a_weekly_slot_and_sees_it_expanded_in_the_calendar(): void
    {
        $this->actingAs($this->user)
            ->postJson(route('availability.calendar.slots.store'), ['dia_semana' => 1, 'hora_inicio' => '09:00', 'hora_fin' => '12:00'])
            ->assertCreated();

        $monday = Carbon::parse('next monday');
        $events = $this->actingAs($this->user)
            ->getJson(route('availability.calendar.events', ['start' => $monday->toDateString(), 'end' => $monday->copy()->addDays(14)->toDateString()]))
            ->assertOk()->json();

        $this->assertCount(2, $events);
        $this->assertSame($monday->toDateString() . 'T09:00', $events[0]['start']);
    }

    public function test_overlapping_slots_are_rejected(): void
    {
        $this->actingAs($this->user)->postJson(route('availability.calendar.slots.store'), ['dia_semana' => 2, 'hora_inicio' => '09:00', 'hora_fin' => '12:00']);

        $this->actingAs($this->user)
            ->postJson(route('availability.calendar.slots.store'), ['dia_semana' => 2, 'hora_inicio' => '11:00', 'hora_fin' => '13:00'])
            ->assertUnprocessable();

        $this->assertSame(1, Availability::count());
    }

    public function test_slot_can_be_moved_to_another_day(): void
    {
        $slot = Availability::create(['organizacion_id' => $this->pro->organizacion_id, 'profesional_id' => $this->pro->id, 'dia_semana' => 1, 'hora_inicio' => '09:00', 'hora_fin' => '10:00', 'intervalo_minutos' => 60, 'is_active' => true]);

        $this->actingAs($this->user)
            ->patchJson(route('availability.calendar.slots.update', $slot), ['dia_semana' => 3, 'hora_inicio' => '14:00', 'hora_fin' => '16:00'])
            ->assertOk();

        $this->assertSame(3, $slot->fresh()->dia_semana);
    }

    public function test_professional_cannot_touch_a_colleagues_slot(): void
    {
        $slot = Availability::create(['organizacion_id' => $this->pro->organizacion_id, 'profesional_id' => $this->colleague->id, 'dia_semana' => 1, 'hora_inicio' => '09:00', 'hora_fin' => '10:00', 'intervalo_minutos' => 60, 'is_active' => true]);

        $this->actingAs($this->user)->deleteJson(route('availability.calendar.slots.destroy', $slot))->assertForbidden();
        $this->assertNotNull($slot->fresh());
    }

    public function test_block_for_a_date_is_created_and_deleted(): void
    {
        $date = Carbon::tomorrow()->toDateString();
        $this->actingAs($this->user)
            ->postJson(route('availability.calendar.blocks.store'), ['fecha' => $date, 'todo_el_dia' => true])
            ->assertCreated();

        $block = AvailabilityBlock::firstOrFail();
        $this->assertTrue($block->todo_el_dia);

        $this->actingAs($this->user)->deleteJson(route('availability.calendar.blocks.destroy', $block))->assertOk();
        $this->assertSame(0, AvailabilityBlock::count());
    }

    public function test_admin_manages_a_professional_of_their_organization(): void
    {
        $admin = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $this->pro->organizacion_id]);

        $this->actingAs($admin)
            ->postJson(route('availability.calendar.slots.store'), ['professional_id' => $this->colleague->id, 'dia_semana' => 5, 'hora_inicio' => '08:00', 'hora_fin' => '12:00'])
            ->assertCreated();

        $this->assertSame($this->colleague->id, Availability::first()->profesional_id);
    }
}
