{{--
    Variables: $user_name, $company_name (nullable), $role, $email_confirmation_url, $expire_minutes
--}}
@php
    $intro = match ($role ?? null) {
        'admin'        => $company_name ? "Creaste tu cuenta para administrar {$company_name}." : 'Creaste tu cuenta de administrador.',
        'professional' => $company_name ? "Te sumaste como consultor de {$company_name}." : 'Te sumaste como consultor.',
        default        => 'Creaste tu cuenta para agendar y seguir tus consultorías.',
    };
    $goal = match ($role ?? null) {
        'admin'        => 'Confirma tu correo para activar tu panel y comenzar a recibir reservas.',
        'professional' => 'Confirma tu correo para ver tu agenda y tus citas.',
        default        => 'Confirma tu correo para ver y gestionar tus citas.',
    };
    $steps = match ($role ?? null) {
        'admin'        => ['Agrega tus servicios', 'Invita a tus consultores', 'Comparte tu página /reservar'],
        'professional' => ['Completa tu perfil', 'Configura tu disponibilidad', 'Revisa tu agenda'],
        default        => ['Revisa tus próximas citas', 'Reprograma o cancela cuando lo necesites', 'Agenda tu siguiente sesión'],
    };
@endphp
<x-email.layout :message="$message ?? null" label="Bienvenida" preheader="Confirma tu correo para activar tu cuenta en Fincconect.">
    <tr>
        <td class="fc-pad" style="padding:36px 32px 8px 32px;">
            <h1 class="fc-h1" style="margin:0 0 18px 0;font-size:28px;line-height:36px;font-weight:700;color:#FFFFFF;">Confirma tu correo<br>y activa tu cuenta</h1>
            <p style="margin:0 0 10px 0;font-size:16px;line-height:25px;color:#E6EDF7;">Hola {{ $user_name }} 👋</p>
            <p style="margin:0 0 10px 0;font-size:15px;line-height:24px;color:#B7C6DB;">{{ $intro }}</p>
            <p style="margin:0 0 24px 0;font-size:15px;line-height:24px;color:#B7C6DB;">{{ $goal }}</p>
            <x-email.button :href="$email_confirmation_url">Confirmar mi correo &rarr;</x-email.button>
        </td>
    </tr>
    <tr>
        <td class="fc-pad" style="padding:28px 32px 4px 32px;">
            <p style="margin:0 0 14px 0;font-size:13px;letter-spacing:1.2px;text-transform:uppercase;color:#7DD3FC;font-weight:700;">Comienza con estos pasos</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                @foreach ($steps as $i => $step)
                    <tr>
                        <td width="44" valign="middle" style="padding:8px 0;">
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
                                <td width="32" height="32" align="center" valign="middle" bgcolor="#0E2442" style="width:32px;height:32px;background-color:#0E2442;border:1px solid #23406A;border-radius:8px;font-size:12px;font-weight:700;color:#2DD4BF;">{{ str_pad($i + 1, 2, '0', STR_PAD_LEFT) }}</td>
                            </tr></table>
                        </td>
                        <td valign="middle" style="padding:8px 0;font-size:15px;line-height:22px;color:#E6EDF7;">{{ $step }}</td>
                    </tr>
                @endforeach
            </table>
        </td>
    </tr>
    <tr>
        <td class="fc-pad" style="padding:20px 32px 32px 32px;">
            <x-email.info-box>El enlace vence en {{ $expire_minutes }} minutos. Si vence, inicia sesión y solicita uno nuevo.</x-email.info-box>
        </td>
    </tr>
    <x-slot:footerNote>Recibes este correo porque se creó una cuenta con esta dirección. Si no fuiste tú, ignóralo y la cuenta no se activará.</x-slot:footerNote>
</x-email.layout>
