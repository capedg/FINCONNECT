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

class PerformanceTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private Professional $pro;
    private Service $service;

    protected function setUp(): void
    {
        parent::setUp();
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        $org = Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);
        $this->admin = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $org->id]);
        $this->pro = Professional::create(['organizacion_id' => $org->id, 'nombre' => 'Ana', 'email' => 'ana@test.com', 'especialidad' => 'Finanzas']);
        $this->service = Service::create(['organizacion_id' => $org->id, 'nombre' => 'Asesoría', 'duracion_minutos' => 60, 'precio' => 100, 'modalidad' => 'virtual']);
    }

    private function appointment(string $hour, string $estado): void
    {
        $appt = app(BookingService::class)->bookAppointment([
            'profesional_id' => $this->pro->id, 'servicio_id' => $this->service->id, 'fecha' => Carbon::today()->toDateString(), 'hora_inicio' => $hour,
            'cliente' => ['nombre' => 'Cliente', 'email' => 'c' . str_replace(':', '', $hour) . '@test.com'],
        ]);
        Appointment::whereKey($appt->id)->update(['estado' => $estado]);
    }

    public function test_monthly_performance_counts_states_attendance_and_hours(): void
    {
        $this->appointment('08:00', 'realizada');
        $this->appointment('10:00', 'realizada');
        $this->appointment('12:00', 'no_asistio');
        $this->appointment('14:00', 'cancelada');

        $this->actingAs($this->admin)->get(route('admin.performance.index'))
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Performance/Index')
                ->where('month', Carbon::today()->format('Y-m'))
                ->where('isCurrentMonth', true)
                ->where('performance.rows.0.total', 3)
                ->where('performance.rows.0.done', 2)
                ->where('performance.rows.0.noShow', 1)
                ->where('performance.rows.0.cancelled', 1)
                ->where('performance.rows.0.attendance', 67)
                ->where('performance.rows.0.hoursServed', 2)
                ->where('performance.totals.attendance', 67));
    }

    public function test_future_or_invalid_months_fall_back_to_the_current_month(): void
    {
        $current = Carbon::today()->format('Y-m');

        $this->actingAs($this->admin)->get(route('admin.performance.index', ['mes' => Carbon::today()->addMonths(2)->format('Y-m')]))
            ->assertInertia(fn ($page) => $page->where('month', $current));
        $this->actingAs($this->admin)->get(route('admin.performance.index', ['mes' => 'nada']))
            ->assertInertia(fn ($page) => $page->where('month', $current));
        $this->actingAs($this->admin)->get(route('admin.performance.index', ['mes' => Carbon::today()->subMonth()->format('Y-m')]))
            ->assertInertia(fn ($page) => $page->where('isCurrentMonth', false)->where('performance.rows.0.total', 0));
    }

    public function test_professionals_cannot_open_the_performance_page(): void
    {
        $user = User::factory()->create(['rol' => 'professional', 'organizacion_id' => $this->pro->organizacion_id]);
        // El middleware de roles saca al usuario hacia su panel en lugar de mostrar la página
        $this->actingAs($user)->get(route('admin.performance.index'))->assertRedirect();
    }
}
