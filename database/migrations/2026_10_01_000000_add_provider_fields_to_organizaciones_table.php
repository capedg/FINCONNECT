<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Registro de prestadores: consultor independiente o empresa consultora, con aprobación del superadmin.
     * Las organizaciones que ya existen quedan aprobadas para no despublicar a nadie.
     */
    public function up(): void
    {
        Schema::table('organizaciones', function (Blueprint $table) {
            $table->string('tipo', 20)->default('empresa')->after('nombre');          // empresa | independiente
            $table->string('documento', 30)->nullable()->after('tipo');               // NIT o cédula
            $table->string('ciudad', 120)->nullable()->after('direccion');
            $table->string('sector', 120)->nullable()->after('ciudad');
            $table->unsignedSmallInteger('tamano_equipo')->nullable()->after('sector');
            $table->string('estado_aprobacion', 20)->default('aprobada')->after('is_active'); // pendiente | aprobada | rechazada
            $table->text('motivo_rechazo')->nullable()->after('estado_aprobacion');
            $table->timestamp('aprobada_at')->nullable()->after('motivo_rechazo');
            $table->foreignId('aprobada_por')->nullable()->after('aprobada_at')->constrained('usuarios')->nullOnDelete();

            $table->index('estado_aprobacion');
        });
    }

    public function down(): void
    {
        Schema::table('organizaciones', function (Blueprint $table) {
            $table->dropConstrainedForeignId('aprobada_por');
            $table->dropIndex(['estado_aprobacion']);
            $table->dropColumn(['tipo', 'documento', 'ciudad', 'sector', 'tamano_equipo', 'estado_aprobacion', 'motivo_rechazo', 'aprobada_at']);
        });
    }
};
