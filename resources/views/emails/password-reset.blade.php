{{--
    Variables: $user_email, $reset_password_url, $request_date, $request_location (nullable), $expire_minutes
--}}
<x-email.layout :message="$message ?? null" label="Seguridad" preheader="Usa este enlace para crear una nueva contraseña.">
    <tr>
        <td class="fc-pad" style="padding:36px 32px 8px 32px;">
            <h1 class="fc-h1" style="margin:0 0 18px 0;font-size:28px;line-height:36px;font-weight:700;color:#FFFFFF;">Restablece tu contraseña</h1>
            <p style="margin:0 0 24px 0;font-size:15px;line-height:24px;color:#B7C6DB;">Recibimos una solicitud para cambiar la contraseña de <span style="color:#FFFFFF;font-weight:600;">{{ $user_email }}</span>.</p>
            <x-email.button :href="$reset_password_url">Crear nueva contraseña &rarr;</x-email.button>
        </td>
    </tr>
    <tr>
        <td class="fc-pad" style="padding:24px 32px 0 32px;">
            <x-email.info-box variant="warning">Si no pediste este cambio, ignora este correo. Tu contraseña actual seguirá funcionando.</x-email.info-box>
        </td>
    </tr>
    <tr>
        <td class="fc-pad" style="padding:18px 32px 32px 32px;font-size:13px;line-height:20px;color:#8193AF;">
            Solicitado el {{ $request_date }}@if (! empty($request_location)) desde {{ $request_location }}@endif.<br>
            El enlace vence en {{ $expire_minutes }} minutos.
        </td>
    </tr>
    <x-slot:footerNote>Fincconect nunca te pedirá tu contraseña por correo.</x-slot:footerNote>
</x-email.layout>
