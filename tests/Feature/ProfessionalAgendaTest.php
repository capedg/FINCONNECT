<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\Service;
use App\Models\User;
use App\Services\BookingService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfessionalAgendaTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Professional $pro;
    private Professional $colleague;
    private Service $service;

    protected function setUp(): void
    {
        parent::setUp();
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        $org = Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);
        $this->user = User::factory()->create(['rol' => 'professional', 'organizacion_id' => $org->id]);
        $this->pro = Professional::create(['organizacion_id' => $org->id, 'user_id' => $this->user->id, 'nombre' => 'Pro', 'email' => $this->user->email, 'especialidad' => 'Finanzas']);
        $this->colleague = Professional::create(['organizacion_id' => $org->id, 'nombre' => 'Colega', 'email' => 'colega@test.com', 'especialidad' => 'Legal']);
        $this->service = Service::create(['organizacion_id' => $org->id, 'nombre' => 'Asesoría', 'duracion_minutos' => 60, 'precio' => 100, 'modalidad' => 'virtual']);
    }

    private function book(Professional $pro, string $date, string $hour = '10:00'): Appointment
    {
        return app(BookingService::class)->bookAppointment([
            'profesional_id' => $pro->id, 'servicio_id' => $this->service->id, 'fecha' => $date, 'hora_inicio' => $hour,
            'cliente' => ['nombre' => 'Cliente', 'email' => 'cliente' . uniqid() . '@test.com'],
        ]);
    }

    public function test_professional_can_close_their_own_appointment_of_today(): void
    {
        $appt = $this->book($this->pro, Carbon::today()->toDateString());

        $this->actingAs($this->user)
            ->post(route('professional.appointments.status', $appt), ['estado' => 'realizada'])
            ->assertSessionHas('success');

        $this->assertSame('realizada', $appt->fresh()->estado);
    }

    public function test_professional_cannot_close_a_colleagues_appointment(): void
    {
        $appt = $this->book($this->colleague, Carbon::today()->toDateString());

        $this->actingAs($this->user)
            ->post(route('professional.appointments.status', $appt), ['estado' => 'realizada'])
            ->assertForbidden();

        $this->assertSame('confirmada', $appt->fresh()->estado);
    }

    public function test_future_appointments_cannot_be_closed_and_other_states_are_rejected(): void
    {
        $future = $this->book($this->pro, Carbon::tomorrow()->toDateString());
        $this->actingAs($this->user)->post(route('professional.appointments.status', $future), ['estado' => 'realizada'])->assertSessionHas('error');
        $this->assertSame('confirmada', $future->fresh()->estado);

        $today = $this->book($this->pro, Carbon::today()->toDateString(), '15:00');
        $this->actingAs($this->user)->post(route('professional.appointments.status', $today), ['estado' => 'cancelada'])->assertSessionHasErrors('estado');
    }

    public function test_agenda_separates_today_from_upcoming(): void
    {
        $this->book($this->pro, Carbon::today()->toDateString());
        $this->book($this->pro, Carbon::tomorrow()->toDateString());

        $this->actingAs($this->user)->get(route('professional.agenda'))
            ->assertInertia(fn ($page) => $page
                ->component('Professional/Agenda')
                ->has('todayAppointments', 1)
                ->has('upcomingAppointments', 1)
                ->where('stats.today', 1)
                ->has('week', 7)
                ->has('recentAppointments')
                ->where('bookingUrl', route('booking.show', 'org')));
    }
}
