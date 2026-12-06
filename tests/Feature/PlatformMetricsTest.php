<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\Plan;
use App\Services\PlatformMetrics;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PlatformMetricsTest extends TestCase
{
    use RefreshDatabase;

    public function test_revenue_counts_each_month_an_organization_was_active(): void
    {
        Carbon::setTestNow('2026-06-15 12:00:00');

        $basico = Plan::create(['nombre' => 'Básico', 'slug' => 'basico', 'precio_mensual' => 29, 'max_usuarios' => 1, 'max_profesionales' => 1, 'max_servicios' => 1, 'max_citas_mes' => 1]);
        $pro = Plan::create(['nombre' => 'Profesional', 'slug' => 'profesional', 'precio_mensual' => 79, 'max_usuarios' => 1, 'max_profesionales' => 1, 'max_servicios' => 1, 'max_citas_mes' => 1]);

        DB::table('organizaciones')->insert([
            // Activa desde marzo: paga marzo, abril, mayo y junio
            ['plan_id' => $pro->id, 'nombre' => 'A', 'slug' => 'a', 'is_active' => true, 'created_at' => '2026-03-10', 'updated_at' => '2026-03-10'],
            // Básico de enero, dado de baja en febrero: paga enero y febrero
            ['plan_id' => $basico->id, 'nombre' => 'B', 'slug' => 'b', 'is_active' => false, 'created_at' => '2026-01-05', 'updated_at' => '2026-02-20'],
        ]);

        $m = app(PlatformMetrics::class)->build();
        $byMonth = collect($m['monthly'])->keyBy('key');

        $this->assertEquals(29, $byMonth['2026-01']['ingresos']);
        $this->assertEquals(29, $byMonth['2026-02']['ingresos']);
        $this->assertEquals(79, $byMonth['2026-03']['ingresos']);
        $this->assertEquals(79, $byMonth['2026-06']['ingresos_profesional']);
        $this->assertEquals(0, $byMonth['2026-06']['ingresos_basico']);
        $this->assertEquals(1, $byMonth['2026-03']['nuevas_profesional']);

        $this->assertEquals(79, $m['mrr']);
        $this->assertEquals(1, $m['activeOrganizations']);

        $year = collect($m['yearly'])->firstWhere('key', '2026');
        $this->assertEquals(29 * 2 + 79 * 4, $year['ingresos']);
        $this->assertEquals(6, $year['meses']);

        Carbon::setTestNow();
    }
}
