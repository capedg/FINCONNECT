<?php

namespace Tests\Feature;

use App\Mail\AppointmentConfirmed;
use App\Mail\AppointmentReminder;
use App\Mail\NewAppointmentForProfessional;
use App\Models\Appointment;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\Service;
use App\Models\User;
use App\Services\BookingService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class NotificationsTest extends TestCase
{
    use RefreshDatabase;

    private Organization $org;
    private Professional $pro;
    private Service $service;

    protected function setUp(): void
    {
        parent::setUp();
        $plan = Plan::create(['nombre' => 'Plan', 'slug' => 'plan', 'max_usuarios' => 10, 'max_profesionales' => 10, 'max_servicios' => 10, 'max_citas_mes' => 100]);
        $this->org = Organization::create(['nombre' => 'Org', 'slug' => 'org', 'plan_id' => $plan->id, 'is_active' => true]);
        $this->pro = Professional::create(['organizacion_id' => $this->org->id, 'nombre' => 'Ana Ruiz', 'email' => 'ana@test.com', 'especialidad' => 'Finanzas']);
        $this->service = Service::create(['organizacion_id' => $this->org->id, 'nombre' => 'Asesoría', 'duracion_minutos' => 60, 'precio' => 100, 'modalidad' => 'virtual']);
    }

    private function book(string $date, string $hour, string $email): Appointment
    {
        return app(BookingService::class)->bookAppointment([
            'profesional_id' => $this->pro->id, 'servicio_id' => $this->service->id, 'fecha' => $date, 'hora_inicio' => $hour,
            'cliente' => ['nombre' => 'Cliente', 'email' => $email],
        ]);
    }

    public function test_reminders_go_to_tomorrows_open_appointments_only_once(): void
    {
        Mail::fake();
        $tomorrow = Carbon::tomorrow()->toDateString();
        $open = $this->book($tomorrow, '09:00', 'uno@test.com');
        $cancelled = $this->book($tomorrow, '11:00', 'dos@test.com');
        Appointment::whereKey($cancelled->id)->update(['estado' => 'cancelada']);
        $this->book(Carbon::today()->addDays(3)->toDateString(), '09:00', 'tres@test.com');

        $this->artisan('citas:recordatorios')->assertSuccessful();
        $this->artisan('citas:recordatorios')->assertSuccessful();

        Mail::assertSent(AppointmentReminder::class, 1);
        Mail::assertSent(AppointmentReminder::class, fn ($m) => $m->hasTo('uno@test.com'));
        $this->assertNotNull($open->fresh()->recordatorio_enviado_at);
    }

    public function test_reminder_email_renders_with_its_own_heading(): void
    {
        $appt = $this->book(Carbon::tomorrow()->toDateString(), '09:00', 'uno@test.com');

        $html = (new AppointmentReminder($appt))->render();

        $this->assertStringContainsString('Tu cita es mañana', $html);
        $this->assertStringContainsString('Asesoría', $html);
    }

    public function test_public_booking_notifies_the_client_and_the_consultant(): void
    {
        Mail::fake();

        $this->post(route('booking.store', 'org'), [
            'servicio_id' => $this->service->id,
            'profesional_id' => $this->pro->id,
            'fecha' => Carbon::tomorrow()->toDateString(),
            'hora_inicio' => '10:00',
            'modalidad' => 'virtual',
            'nombre' => 'Laura',
            'email' => 'laura@test.com',
        ])->assertRedirect();

        Mail::assertSent(AppointmentConfirmed::class, fn ($m) => $m->hasTo('laura@test.com'));
        Mail::assertSent(NewAppointmentForProfessional::class, fn ($m) => $m->hasTo('ana@test.com'));
    }

    public function test_consultant_email_renders_the_client(): void
    {
        $appt = $this->book(Carbon::tomorrow()->toDateString(), '09:00', 'laura@test.com');

        $html = (new NewAppointmentForProfessional($appt))->render();

        $this->assertStringContainsString('Tienes una nueva cita', $html);
        $this->assertStringContainsString('laura@test.com', $html);
    }

    public function test_appointments_can_be_filtered_by_unclosed(): void
    {
        $past = $this->book(Carbon::tomorrow()->toDateString(), '09:00', 'uno@test.com');
        Appointment::whereKey($past->id)->update(['fecha' => Carbon::yesterday()->toDateString()]);
        $this->book(Carbon::tomorrow()->toDateString(), '11:00', 'dos@test.com');
        $admin = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $this->org->id]);

        $this->actingAs($admin)->get(route('admin.appointments.index', ['estado' => 'sin_cerrar']))
            ->assertInertia(fn ($page) => $page
                ->has('appointments.data', 1)
                ->where('appointments.data.0.id', $past->id)
                ->where('filters.estado', 'sin_cerrar'));
    }

    public function test_performance_can_be_exported_as_csv(): void
    {
        $appt = $this->book(Carbon::today()->toDateString(), '09:00', 'uno@test.com');
        Appointment::whereKey($appt->id)->update(['estado' => 'realizada']);
        $admin = User::factory()->create(['rol' => 'admin', 'organizacion_id' => $this->org->id]);

        $response = $this->actingAs($admin)->get(route('admin.performance.export'));

        $response->assertOk()->assertDownload('desempeno-equipo-' . Carbon::today()->format('Y-m') . '.csv');
        $csv = $response->streamedContent();
        $this->assertStringContainsString('Consultor;Especialidad', $csv);
        $this->assertStringContainsString('"Ana Ruiz";Finanzas;Activo;1;1;0;0;0;100%', $csv);
    }
}
