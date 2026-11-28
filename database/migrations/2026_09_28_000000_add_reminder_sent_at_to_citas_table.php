<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Marca cuándo se envió el recordatorio de la cita, para no mandarlo dos veces. */
    public function up(): void
    {
        Schema::table('citas', function (Blueprint $table) {
            $table->timestamp('recordatorio_enviado_at')->nullable()->after('motivo_cancelacion');
        });
    }

    public function down(): void
    {
        Schema::table('citas', function (Blueprint $table) {
            $table->dropColumn('recordatorio_enviado_at');
        });
    }
};
