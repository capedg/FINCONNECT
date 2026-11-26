<?php

// Assets de los correos transaccionales. Los clientes de correo necesitan URLs absolutas
// y públicas: en producción EMAIL_ASSET_BASE_URL debe apuntar al dominio real.

return [

    'base_url' => rtrim(env('EMAIL_ASSET_BASE_URL', env('APP_URL', 'http://localhost')), '/'),

    'logo' => [
        'light_bg' => 'imagenes/logo.png',
        'dark_bg'  => 'imagenes/email/logo-blanco.png',
        'width'    => 150,
    ],

    'links' => [
        'privacy' => env('EMAIL_PRIVACY_URL'),
        'terms'   => env('EMAIL_TERMS_URL'),
        'support' => env('EMAIL_SUPPORT_URL', 'mailto:' . env('MAIL_FROM_ADDRESS')),
    ],

];
