<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\Client;
use App\Models\Organization;
use App\Models\Plan;
use App\Models\Professional;
use App\Models\Service;
use App\Services\BookingService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use InvalidArgumentException;
use Tests\TestCase;

class BookingEngineTest extends TestCase
{
    use RefreshDatabase;

    public function test_booking_service_prevents_double_booking(): void
    {
        $plan = Plan::create([
            'nombre' => 'Test Plan',
            'slug' => 'test-plan',
            'max_usuarios' => 10,
            'max_profesionales' => 5,
            'max_servicios' => 10,
            'max_citas_mes' => 100,
        ]);

        $org = Organization::create([
            'nombre' => 'Test Org',
            'slug' => 'test-org',
            'plan_id' => $plan->id,
        ]);

        $prof = Professional::create([
            'organizacion_id' => $org->id,
            'nombre' => 'Dr. Juan',
            'email' => 'juan@test.com',
            'especialidad' => 'Finanzas',
        ]);

        $service = Service::create([
            'organizacion_id' => $org->id,
            'nombre' => 'Consultoría Express',
            'duracion_minutos' => 60,
            'precio' => 100.00,
            'modalidad' => 'virtual',
        ]);

        $bookingService = app(BookingService::class);
        $date = Carbon::tomorrow()->toDateString();

        // 1. First booking succeeds
        $appt1 = $bookingService->bookAppointment([
            'profesional_id' => $prof->id,
            'servicio_id' => $service->id,
            'fecha' => $date,
            'hora_inicio' => '10:00:00',
            'cliente' => [
                'nombre' => 'Cliente A',
                'email' => 'clienteA@test.com',
            ],
        ]);

        $this->assertNotNull($appt1->id);
        $this->assertEquals('10:00:00', $appt1->hora_inicio);
        $this->assertEquals('11:00:00', $appt1->hora_fin);

        // 2. Second booking with exact same slot must throw Exception
        $this->expectException(InvalidArgumentException::class);
        $bookingService->bookAppointment([
            'profesional_id' => $prof->id,
            'servicio_id' => $service->id,
            'fecha' => $date,
            'hora_inicio' => '10:00:00',
            'cliente' => [
                'nombre' => 'Cliente B',
                'email' => 'clienteB@test.com',
            ],
        ]);
    }
}
