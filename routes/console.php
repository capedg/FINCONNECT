<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Recordatorio por correo de las citas del día siguiente (requiere `php artisan schedule:work` o el cron del servidor)
Schedule::command('citas:recordatorios')->dailyAt('08:00');
