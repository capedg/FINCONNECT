<?php

namespace Database\Seeders;

use App\Models\Organization;
use App\Models\Plan;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Organizaciones de demostración para poblar las gráficas del superadmin.
 * Todas usan el prefijo "demo-" en el slug. Volver a correr el seeder las reemplaza;
 * para borrarlas: Organization::where('slug', 'like', 'demo-%')->delete();
 */
class DemoOrganizationsSeeder extends Seeder
{
    private const NAMES = [
        'Asesores Pacífico', 'Grupo Andes Contable', 'Norte Tributario', 'Capital Consultores', 'Sierra Legal',
        'Delta Finanzas', 'Horizonte Patrimonial', 'Faro Auditores', 'Cumbre Estrategia', 'Río Claro Asesores',
        'Vértice Consultoría', 'Brújula Financiera', 'Altamar Legal', 'Puente Contable', 'Mirador Inversiones',
        'Ceiba Consultores', 'Tangara Finanzas', 'Orquídea Asesoría', 'Cóndor Tributario', 'Sabana Legal',
        'Guadua Consultores', 'Ámbar Patrimonial', 'Cardinal Auditores', 'Nevado Estrategia', 'Palmar Finanzas',
        'Laurel Consultoría', 'Caribe Contable', 'Aurora Asesores', 'Roble Legal', 'Magdalena Finanzas',
        'Ocaso Consultores', 'Volcán Estrategia', 'Colibrí Asesoría', 'Llanura Contable', 'Arrecife Legal', 'Cedro Finanzas',
    ];

    public function run(): void
    {
        $plans = Plan::orderBy('precio_mensual')->get()->keyBy('slug');
        if ($plans->isEmpty()) {
            $this->command?->warn('No hay planes: corre primero DatabaseSeeder.');
            return;
        }

        $this->clear();
        mt_srand(20260927);

        $start = Carbon::now()->startOfMonth()->subMonths(17);
        $rows = [];

        foreach (self::NAMES as $i => $name) {
            // Crecimiento: más organizaciones en los meses recientes
            $monthOffset = (int) floor(17 * sqrt(mt_rand(0, 1000) / 1000));
            $created = $start->copy()->addMonths($monthOffset)->addDays(mt_rand(0, 26))->setTime(mt_rand(8, 18), mt_rand(0, 59));
            if ($created->isFuture()) {
                $created = Carbon::now()->subDays(mt_rand(1, 5));
            }

            $roll = mt_rand(1, 100);
            $slug = $roll <= 45 ? 'basico' : ($roll <= 80 ? 'profesional' : 'empresarial');
            $plan = $plans->get($slug) ?? $plans->first();

            // ~12 % se da de baja; updated_at marca el mes de la baja
            $churned = mt_rand(1, 100) <= 12 && $created->lt(Carbon::now()->subMonths(3));
            $updated = $churned ? $created->copy()->addMonths(mt_rand(2, 6)) : $created->copy();
            if ($updated->isFuture()) {
                $updated = Carbon::now();
            }

            $rows[] = [
                'plan_id' => $plan->id,
                'nombre' => $name,
                'slug' => 'demo-' . str($name)->slug(),
                'email' => 'contacto@' . str($name)->slug() . '.demo',
                'color_primario' => ['#2563EB', '#0D9488', '#7C3AED', '#DB2777', '#EA580C'][$i % 5],
                'is_active' => ! $churned,
                'created_at' => $created,
                'updated_at' => $updated,
            ];
        }

        DB::table('organizaciones')->insert($rows);
        $this->command?->info(count($rows) . ' organizaciones de demostración creadas.');
    }

    public function clear(): void
    {
        Organization::where('slug', 'like', 'demo-%')->delete();
    }
}
