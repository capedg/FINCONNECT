<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Plan extends Model
{
    use HasFactory;

    protected $table = 'planes';

    protected $fillable = [
        'nombre',
        'slug',
        'descripcion',
        'precio_mensual',
        'max_usuarios',
        'max_profesionales',
        'max_servicios',
        'max_citas_mes',
        'caracteristicas',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'precio_mensual' => 'decimal:2',
            'max_usuarios' => 'integer',
            'max_profesionales' => 'integer',
            'max_servicios' => 'integer',
            'max_citas_mes' => 'integer',
            'caracteristicas' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function organizations()
    {
        return $this->hasMany(Organization::class, 'plan_id');
    }
}
