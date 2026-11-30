<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AvailabilityBlock extends Model
{
    use HasFactory, BelongsToTenant;

    protected $table = 'bloqueos_disponibilidad';

    protected $fillable = [
        'organizacion_id',
        'profesional_id',
        'fecha',
        'hora_inicio',
        'hora_fin',
        'todo_el_dia',
        'motivo',
    ];

    protected function casts(): array
    {
        return [
            'fecha' => 'date:Y-m-d',
            'todo_el_dia' => 'boolean',
        ];
    }

    public function professional()
    {
        return $this->belongsTo(Professional::class, 'profesional_id');
    }
}
