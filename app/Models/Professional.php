<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Professional extends Model
{
    use HasFactory, BelongsToTenant;

    protected $table = 'profesionales';

    protected $fillable = [
        'organizacion_id',
        'user_id',
        'nombre',
        'email',
        'telefono',
        'especialidad',
        'titulo_profesional',
        'biografia',
        'avatar',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function services()
    {
        return $this->belongsToMany(Service::class, 'profesional_servicio', 'profesional_id', 'servicio_id')->withTimestamps();
    }

    public function availabilities()
    {
        return $this->hasMany(Availability::class, 'profesional_id');
    }

    public function availabilityBlocks()
    {
        return $this->hasMany(AvailabilityBlock::class, 'profesional_id');
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'profesional_id');
    }
}
