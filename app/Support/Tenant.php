<?php

namespace App\Support;

/**
 * Organización fijada explícitamente para la petición actual (p. ej. el portal /reservar/{slug}).
 * Cuando está fijada, tiene prioridad sobre la organización del usuario autenticado.
 */
final class Tenant
{
    private static ?int $forcedOrganizationId = null;

    public static function force(?int $organizationId): void
    {
        self::$forcedOrganizationId = $organizationId;
    }

    public static function forcedId(): ?int
    {
        return self::$forcedOrganizationId;
    }

    /** Ejecuta $callback con la organización fijada y la restaura al terminar. */
    public static function run(int $organizationId, callable $callback): mixed
    {
        $previous = self::$forcedOrganizationId;
        self::$forcedOrganizationId = $organizationId;

        try {
            return $callback();
        } finally {
            self::$forcedOrganizationId = $previous;
        }
    }
}
