<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AppointmentHistory extends Model
{
    use HasFactory, BelongsToTenant;

    protected $table = 'historial_citas';

    protected $fillable = [
        'organizacion_id',
        'cita_id',
        'user_id',
        'accion',
        'descripcion',
        'datos_anteriores',
        'datos_nuevos',
    ];

    protected function casts(): array
    {
        return [
            'datos_anteriores' => 'array',
            'datos_nuevos' => 'array',
        ];
    }

    public function appointment()
    {
        return $this->belongsTo(Appointment::class, 'cita_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
