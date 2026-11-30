<?php

namespace App\Traits;

use App\Support\Tenant;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * Aísla los datos por organización (multi-tenant por fila, columna organizacion_id).
 *
 * - Organización fijada (portal público): solo esa organización.
 * - superadmin: sin filtro.
 * - admin / professional: solo su organización; sin organización asignada no ven nada.
 * - client / user: sin filtro por organización; sus controladores filtran por sus propias citas.
 * - Sin sesión y sin organización fijada (consola, seeders, colas): sin filtro.
 */
trait BelongsToTenant
{
    public const TENANT_SCOPED_ROLES = ['admin', 'professional'];

    protected static function bootBelongsToTenant(): void
    {
        static::addGlobalScope('tenant', function (Builder $builder) {
            $column = $builder->getModel()->qualifyColumn('organizacion_id');

            if (($forced = Tenant::forcedId()) !== null) {
                $builder->where($column, $forced);
                return;
            }

            $user = auth()->user();
            if (! $user || ! in_array($user->rol, self::TENANT_SCOPED_ROLES, true)) {
                return;
            }

            if ($user->organizacion_id) {
                $builder->where($column, $user->organizacion_id);
            } else {
                $builder->whereRaw('1 = 0');
            }
        });

        static::creating(function (Model $model) {
            if ($model->organizacion_id) {
                return;
            }

            $model->organizacion_id = Tenant::forcedId() ?? auth()->user()?->organizacion_id;
        });
    }

    public function organization()
    {
        return $this->belongsTo(\App\Models\Organization::class, 'organizacion_id');
    }
}
