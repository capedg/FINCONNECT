<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Planes SaaS
        Schema::create('planes', function (Blueprint $table) {
            $table->id();
            $table->string('nombre');
            $table->string('slug')->unique();
            $table->text('descripcion')->nullable();
            $table->decimal('precio_mensual', 10, 2)->default(0);
            $table->integer('max_usuarios')->default(5);
            $table->integer('max_profesionales')->default(3);
            $table->integer('max_servicios')->default(10);
            $table->integer('max_citas_mes')->default(100);
            $table->json('caracteristicas')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. Organizaciones (Tenants)
        Schema::create('organizaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('plan_id')->nullable()->constrained('planes')->nullOnDelete();
            $table->string('nombre');
            $table->string('slug')->unique();
            $table->string('email')->nullable();
            $table->string('telefono')->nullable();
            $table->string('direccion')->nullable();
            $table->text('descripcion')->nullable();
            $table->string('logo')->nullable();
            $table->string('color_primario')->default('#2563EB');
            $table->boolean('is_active')->default(true);
            $table->json('configuracion')->nullable();
            $table->timestamps();
        });

        // 3. Modificar tabla usuarios para asociar a organizacion
        Schema::table('usuarios', function (Blueprint $table) {
            $table->foreignId('organizacion_id')->nullable()->after('id')->constrained('organizaciones')->nullOnDelete();
            $table->boolean('is_active')->default(true)->after('password');
        });

        // 4. Profesionales / Consultores
        Schema::create('profesionales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizacion_id')->constrained('organizaciones')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('usuarios')->nullOnDelete();
            $table->string('nombre');
            $table->string('email');
            $table->string('telefono')->nullable();
            $table->string('especialidad');
            $table->string('titulo_profesional')->nullable();
            $table->text('biografia')->nullable();
            $table->string('avatar')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 5. Clientes
        Schema::create('clientes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizacion_id')->constrained('organizaciones')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('usuarios')->nullOnDelete();
            $table->string('nombre');
            $table->string('email');
            $table->string('telefono')->nullable();
            $table->string('documento_identidad')->nullable();
            $table->text('notas')->nullable();
            $table->timestamps();
        });

        // 6. Servicios de Consultoría
        Schema::create('servicios', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizacion_id')->constrained('organizaciones')->cascadeOnDelete();
            $table->string('nombre');
            $table->text('descripcion')->nullable();
            $table->integer('duracion_minutos')->default(60);
            $table->decimal('precio', 10, 2)->default(0);
            $table->enum('modalidad', ['presencial', 'virtual', 'hibrida'])->default('virtual');
            $table->string('color')->default('#3B82F6');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 7. Pivot Profesional - Servicio
        Schema::create('profesional_servicio', function (Blueprint $table) {
            $table->id();
            $table->foreignId('profesional_id')->constrained('profesionales')->cascadeOnDelete();
            $table->foreignId('servicio_id')->constrained('servicios')->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['profesional_id', 'servicio_id']);
        });

        // 8. Disponibilidad Semanal
        Schema::create('disponibilidades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizacion_id')->constrained('organizaciones')->cascadeOnDelete();
            $table->foreignId('profesional_id')->constrained('profesionales')->cascadeOnDelete();
            $table->tinyInteger('dia_semana'); // 0=Domingo, 1=Lunes, ..., 6=Sábado
            $table->time('hora_inicio');
            $table->time('hora_fin');
            $table->integer('intervalo_minutos')->default(60);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 9. Bloqueos y Excepciones de Disponibilidad
        Schema::create('bloqueos_disponibilidad', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizacion_id')->constrained('organizaciones')->cascadeOnDelete();
            $table->foreignId('profesional_id')->constrained('profesionales')->cascadeOnDelete();
            $table->date('fecha');
            $table->time('hora_inicio')->nullable();
            $table->time('hora_fin')->nullable();
            $table->boolean('todo_el_dia')->default(true);
            $table->string('motivo')->nullable();
            $table->timestamps();
        });

        // 10. Citas / Reservas
        Schema::create('citas', function (Blueprint $table) {
            $table->id();
            $table->string('codigo_reserva')->unique();
            $table->foreignId('organizacion_id')->constrained('organizaciones')->cascadeOnDelete();
            $table->foreignId('servicio_id')->constrained('servicios')->cascadeOnDelete();
            $table->foreignId('profesional_id')->constrained('profesionales')->cascadeOnDelete();
            $table->foreignId('cliente_id')->constrained('clientes')->cascadeOnDelete();
            $table->date('fecha');
            $table->time('hora_inicio');
            $table->time('hora_fin');
            $table->enum('estado', ['pendiente', 'confirmada', 'reprogramada', 'cancelada', 'realizada', 'no_asistio'])->default('confirmada');
            $table->enum('modalidad', ['presencial', 'virtual'])->default('virtual');
            $table->string('ubicacion_o_enlace')->nullable();
            $table->text('notas_cliente')->nullable();
            $table->text('notas_internas')->nullable();
            $table->text('motivo_cancelacion')->nullable();
            $table->timestamps();

            // Índices para optimizar búsqueda de disponibilidad y prevención de solapamientos
            $table->index(['profesional_id', 'fecha', 'estado']);
            $table->index(['organizacion_id', 'fecha']);
        });

        // 11. Historial de Citas / Auditoría
        Schema::create('historial_citas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizacion_id')->constrained('organizaciones')->cascadeOnDelete();
            $table->foreignId('cita_id')->constrained('citas')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('usuarios')->nullOnDelete();
            $table->string('accion'); // creada, confirmada, reprogramada, cancelada, realizada, etc.
            $table->text('descripcion');
            $table->json('datos_anteriores')->nullable();
            $table->json('datos_nuevos')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('historial_citas');
        Schema::dropIfExists('citas');
        Schema::dropIfExists('bloqueos_disponibilidad');
        Schema::dropIfExists('disponibilidades');
        Schema::dropIfExists('profesional_servicio');
        Schema::dropIfExists('servicios');
        Schema::dropIfExists('clientes');
        Schema::dropIfExists('profesionales');

        Schema::table('usuarios', function (Blueprint $table) {
            $table->dropForeign(['organizacion_id']);
            $table->dropColumn(['organizacion_id', 'is_active']);
        });

        Schema::dropIfExists('organizaciones');
        Schema::dropIfExists('planes');
    }
};
