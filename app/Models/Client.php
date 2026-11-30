<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Client extends Model
{
    use HasFactory, BelongsToTenant;

    protected $table = 'clientes';

    protected $fillable = [
        'organizacion_id',
        'user_id',
        'nombre',
        'email',
        'telefono',
        'documento_identidad',
        'notas',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class, 'cliente_id');
    }
}
