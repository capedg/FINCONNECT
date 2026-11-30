<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Organization extends Model
{
    use HasFactory;

    protected $table = 'organizaciones';

    protected $fillable = [
        'plan_id',
        'nombre',
        'tipo',
        'documento',
        'slug',
        'email',
        'telefono',
        'direccion',
        'ciudad',
        'sector',
        'tamano_equipo',
        'descripcion',
        'logo',
        'color_primario',
        'is_active',
        'configuracion',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'configuracion' => 'array',
            'aprobada_at' => 'datetime',
        ];
    }

    // estado_aprobacion, aprobada_at y aprobada_por quedan fuera de $fillable a propósito:
    // solo el registro y el superadmin los cambian, de forma explícita.
    public const TIPO_EMPRESA = 'empresa';
    public const TIPO_INDEPENDIENTE = 'independiente';

    public const PENDIENTE = 'pendiente';
    public const APROBADA = 'aprobada';
    public const RECHAZADA = 'rechazada';

    /** Solo las organizaciones aprobadas se publican y reciben reservas. */
    public function scopeAprobadas($query)
    {
        return $query->where('estado_aprobacion', self::APROBADA);
    }

    public function isApproved(): bool
    {
        return ($this->estado_aprobacion ?? self::APROBADA) === self::APROBADA;
    }

    public function plan()
    {
        return $this->belongsTo(Plan::class, 'plan_id');
    }

    public function users()
    {
        return $this->hasMany(User::class, 'organizacion_id');
    }

    public function professionals()
    {
        return $this->hasMany(Professional::class, 'organizacion_id');
    }

    public function clients()
    {
        return $this->hasMany(Client::class, 'organizacion_id');
    }

    public function services()
    {
        return $this->hasMany(Service::class, 'organizacion_id');
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'organizacion_id');
    }
}
