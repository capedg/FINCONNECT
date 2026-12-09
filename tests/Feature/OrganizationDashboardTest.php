<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Availability;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\Service;
use App\Models\User;
use App\Services\BookingService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrganizationDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_dashboard_summarizes_the_team_and_what_needs_attention(): void
    {
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        $org = Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);
        $admin = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $org->id]);
        $pro = Professional::create(['organizacion_id' => $org->id, 'nombre' => 'Ana', 'email' => 'ana@test.com', 'especialidad' => 'Finanzas']);
        $service = Service::create(['organizacion_id' => $org->id, 'nombre' => 'Asesoría', 'duracion_minutos' => 60, 'precio' => 100, 'modalidad' => 'virtual']);
        Availability::create(['organizacion_id' => $org->id, 'profesional_id' => $pro->id, 'dia_semana' => 1, 'hora_inicio' => '08:00', 'hora_fin' => '12:00', 'intervalo_minutos' => 60, 'is_active' => true]);

        $appt = app(BookingService::class)->bookAppointment([
            'profesional_id' => $pro->id, 'servicio_id' => $service->id, 'fecha' => Carbon::today()->toDateString(), 'hora_inicio' => '10:00',
            'cliente' => ['nombre' => 'Cliente', 'email' => 'cliente@test.com'],
        ]);
        // Simula una cita de ayer que nadie cerró
        Appointment::whereKey($appt->id)->update(['fecha' => Carbon::yesterday()->toDateString()]);

        // Un consultor sin horario y un usuario con rol de consultor sin perfil
        Professional::create(['organizacion_id' => $org->id, 'nombre' => 'Beto', 'email' => 'beto@test.com', 'especialidad' => 'Legal']);
        User::factory()->create(['rol' => 'professional', 'organizacion_id' => $org->id, 'email' => 'suelto@test.com']);

        $this->actingAs($admin)->get(route('dashboard'))
            ->assertInertia(fn ($page) => $page
                ->component('Dashboard')
                ->missing('todayAppointments')
                ->has('insights.trend', 30)
                ->where('insights.kpis.professionals', 2)
                ->where('insights.kpis.unclosed', 1)
                ->where('insights.kpis.noSchedule', 1)
                ->where('insights.team.0.name', 'Ana')
                ->where('insights.team.0.openMinutes', 240)
                ->where('insights.team.0.unclosed', 1)
                ->where('insights.team.1.status', 'no_schedule')
                ->has('insights.attention', 3)
                ->where('insights.attention.0.type', 'unclosed')
                ->where('insights.attention.1.type', 'no_schedule')
                ->where('insights.attention.2.type', 'unlinked'));
    }

    public function test_admin_sees_the_profile_of_a_consultant_of_their_organization_only(): void
    {
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        $org = Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);
        $other = Organization::create(['nombre' => 'Otra', 'slug' => 'otra', 'plan_id' => $plan->id, 'is_active' => true]);
        $admin = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $org->id]);
        $pro = Professional::create(['organizacion_id' => $org->id, 'nombre' => 'Ana', 'email' => 'ana@test.com', 'especialidad' => 'Finanzas']);
        $foreign = Professional::create(['organizacion_id' => $other->id, 'nombre' => 'Ajeno', 'email' => 'ajeno@test.com', 'especialidad' => 'Legal']);
        Availability::create(['organizacion_id' => $org->id, 'profesional_id' => $pro->id, 'dia_semana' => 2, 'hora_inicio' => '09:00', 'hora_fin' => '11:00', 'intervalo_minutos' => 60, 'is_active' => true]);

        $this->actingAs($admin)->get(route('admin.professionals.show', $pro))
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Professionals/Show')
                ->where('professional.id', $pro->id)
                ->where('summary.openMinutes', 120)
                ->has('weekAppointments')
                ->has('history'));

        $this->actingAs($admin)->get(route('admin.professionals.show', $foreign))->assertNotFound();
    }

    public function test_attendance_is_the_share_of_closed_appointments_that_happened(): void
    {
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        $org = Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);
        $admin = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $org->id]);
        $pro = Professional::create(['organizacion_id' => $org->id, 'nombre' => 'Ana', 'email' => 'ana@test.com', 'especialidad' => 'Finanzas']);
        $service = Service::create(['organizacion_id' => $org->id, 'nombre' => 'Asesoría', 'duracion_minutos' => 60, 'precio' => 100, 'modalidad' => 'virtual']);

        foreach (['09:00' => 'realizada', '11:00' => 'realizada', '13:00' => 'realizada', '15:00' => 'no_asistio'] as $hour => $estado) {
            $appt = app(BookingService::class)->bookAppointment([
                'profesional_id' => $pro->id, 'servicio_id' => $service->id, 'fecha' => Carbon::today()->toDateString(), 'hora_inicio' => $hour,
                'cliente' => ['nombre' => 'Cliente', 'email' => "c{$hour[0]}{$hour[1]}@test.com"],
            ]);
            Appointment::whereKey($appt->id)->update(['estado' => $estado]);
        }

        $this->actingAs($admin)->get(route('dashboard'))
            ->assertInertia(fn ($page) => $page->where('insights.kpis.attendance', 75));
    }
}
