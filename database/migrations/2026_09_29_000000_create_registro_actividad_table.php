<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Auditoría de acciones sobre el equipo, usuarios y servicios (las citas ya usan historial_citas). */
    public function up(): void
    {
        Schema::create('registro_actividad', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizacion_id')->nullable()->constrained('organizaciones')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('usuarios')->nullOnDelete();
            $table->string('accion', 40);   // creado, actualizado, eliminado
            $table->string('entidad', 40);  // consultor, usuario, servicio
            $table->unsignedBigInteger('entidad_id')->nullable();
            $table->string('descripcion');
            $table->string('ip', 45)->nullable();
            $table->timestamps();

            $table->index(['organizacion_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('registro_actividad');
    }
};
