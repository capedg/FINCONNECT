<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    protected $table = 'usuarios';

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'organizacion_id',
        'nombre',
        'email',
        'password',
        'rol',
        'telefono',
        'fecha_nacimiento',
        'is_active',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    public function organization()
    {
        return $this->belongsTo(Organization::class, 'organizacion_id');
    }

    public function professionalProfile()
    {
        return $this->hasOne(Professional::class, 'user_id');
    }

    public function clientProfile()
    {
        return $this->hasOne(Client::class, 'user_id');
    }

    // Role helper methods
    public function isSuperAdmin(): bool
    {
        return $this->rol === 'superadmin';
    }

    public function isOrgAdmin(): bool
    {
        return $this->rol === 'admin';
    }

    public function isProfessional(): bool
    {
        return $this->rol === 'professional';
    }

    public function isClient(): bool
    {
        return $this->rol === 'client' || $this->rol === 'user';
    }

    /** Usa los valores guardados en la BD, no cambios aún sin guardar. */
    public function isLastAdminOfOrganization(): bool
    {
        $orgId = $this->getOriginal('organizacion_id');

        return $this->getOriginal('rol') === 'admin' && $orgId
            && ! static::where('organizacion_id', $orgId)->where('rol', 'admin')->whereKeyNot($this->getKey())->exists();
    }

    public function isLastSuperadmin(): bool
    {
        return $this->getOriginal('rol') === 'superadmin'
            && ! static::where('rol', 'superadmin')->whereKeyNot($this->getKey())->exists();
    }

    /** Mensaje de por qué no se puede quitar este usuario de su rol actual, o null si se puede. */
    public function removalBlockedReason(): ?string
    {
        if ($this->isLastAdminOfOrganization()) {
            return 'Es el único administrador de su organización. Asigna otro administrador antes.';
        }
        if ($this->isLastSuperadmin()) {
            return 'Es el único superadmin de la plataforma. Crea otro superadmin antes.';
        }

        return null;
    }
}
