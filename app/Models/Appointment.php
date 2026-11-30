<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    use HasFactory, BelongsToTenant;

    protected $table = 'citas';

    protected $fillable = [
        'codigo_reserva',
        'organizacion_id',
        'servicio_id',
        'profesional_id',
        'cliente_id',
        'fecha',
        'hora_inicio',
        'hora_fin',
        'estado',
        'modalidad',
        'ubicacion_o_enlace',
        'notas_cliente',
        'notas_internas',
        'motivo_cancelacion',
    ];

    protected function casts(): array
    {
        return [
            'fecha' => 'date:Y-m-d',
        ];
    }

    public function service()
    {
        return $this->belongsTo(Service::class, 'servicio_id');
    }

    public function professional()
    {
        return $this->belongsTo(Professional::class, 'profesional_id');
    }

    public function client()
    {
        return $this->belongsTo(Client::class, 'cliente_id');
    }

    public function histories()
    {
        return $this->hasMany(AppointmentHistory::class, 'cita_id')->latest();
    }
}
