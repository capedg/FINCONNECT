<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Availability extends Model
{
    use HasFactory, BelongsToTenant;

    protected $table = 'disponibilidades';

    protected $fillable = [
        'organizacion_id',
        'profesional_id',
        'dia_semana',
        'hora_inicio',
        'hora_fin',
        'intervalo_minutos',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'dia_semana' => 'integer',
            'intervalo_minutos' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function professional()
    {
        return $this->belongsTo(Professional::class, 'profesional_id');
    }

    public function getNombreDiaAttribute(): string
    {
        $dias = [
            0 => 'Domingo',
            1 => 'Lunes',
            2 => 'Martes',
            3 => 'Miércoles',
            4 => 'Jueves',
            5 => 'Viernes',
            6 => 'Sábado',
        ];

        return $dias[$this->dia_semana] ?? 'Desconocido';
    }
}
