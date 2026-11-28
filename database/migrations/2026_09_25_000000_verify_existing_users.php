<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

// Al activar la verificación de correo, las cuentas existentes quedan verificadas
// para que nadie pierda el acceso de golpe.
return new class extends Migration
{
    public function up(): void
    {
        DB::table('usuarios')->whereNull('email_verified_at')->update(['email_verified_at' => now()]);
    }

    public function down(): void
    {
        //
    }
};
