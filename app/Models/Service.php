<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use HasFactory, BelongsToTenant;

    protected $table = 'servicios';

    protected $fillable = [
        'organizacion_id',
        'nombre',
        'descripcion',
        'duracion_minutos',
        'precio',
        'modalidad',
        'color',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'duracion_minutos' => 'integer',
            'precio' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function professionals()
    {
        return $this->belongsToMany(Professional::class, 'profesional_servicio', 'servicio_id', 'profesional_id')->withTimestamps();
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'servicio_id');
    }
}
