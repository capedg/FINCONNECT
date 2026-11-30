<?php

namespace App\Models;

use App\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    use BelongsToTenant;

    protected $table = 'registro_actividad';

    protected $fillable = ['organizacion_id', 'user_id', 'accion', 'entidad', 'entidad_id', 'descripcion', 'ip'];

    /** Registra quién hizo qué. Nunca debe interrumpir la acción principal si falla. */
    public static function record(string $accion, string $entidad, Model $subject, string $descripcion): void
    {
        try {
            static::create([
                'organizacion_id' => $subject instanceof Organization
                    ? $subject->id
                    : ($subject->organizacion_id ?? auth()->user()?->organizacion_id),
                'user_id' => auth()->id(),
                'accion' => $accion,
                'entidad' => $entidad,
                'entidad_id' => $subject->getKey(),
                'descripcion' => $descripcion,
                'ip' => request()->ip(),
            ]);
        } catch (\Throwable $e) {
            report($e);
        }
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
