<?php

namespace App\Support;

use Illuminate\Mail\Message;
use WeakMap;

class EmailAssets
{
    private static ?WeakMap $embedded = null;

    public static function url(string $path): string
    {
        return config('email_assets.base_url') . '/' . ltrim($path, '/');
    }

    /**
     * Al enviar, incrusta el logo en el correo (CID) para que se vea sin depender
     * de un servidor público. Sin mensaje (vista previa) devuelve la URL.
     */
    public static function logo(string $variant = 'dark_bg', ?Message $message = null): string
    {
        $path = config("email_assets.logo.$variant");

        if (! $message) {
            return self::url($path);
        }

        // Header y footer usan el mismo logo: se adjunta una sola vez por mensaje
        self::$embedded ??= new WeakMap;
        $cids = self::$embedded[$message] ?? [];
        $cids[$variant] ??= $message->embed(public_path($path));
        self::$embedded[$message] = $cids;

        return $cids[$variant];
    }
}
