{{--
    Estado de la solicitud de un prestador.
    Variables: $status (recibida|aprobada|rechazada), $user_name, $organization_name, $reason (nullable), $panel_url, $booking_url
--}}
@php
    $copy = [
        'recibida' => [
            'label' => 'Solicitud recibida',
            'title' => 'Recibimos tu solicitud',
            'intro' => "Hola {$user_name}. Gracias por registrar a {$organization_name} en Fincconect. Revisaremos tus datos y te avisaremos por correo.",
            'next' => 'Mientras tanto, entra a tu panel y deja listos tus servicios y tu horario de atención: así tu página de reservas estará completa el día que la publiquemos.',
        ],
        'aprobada' => [
            'label' => 'Cuenta aprobada',
            'title' => 'Tu cuenta fue aprobada',
            'intro' => "Hola {$user_name}. {$organization_name} ya está publicada en Fincconect y puede recibir reservas.",
            'next' => 'Comparte tu página de reservas con tus clientes. Las citas que agenden llegarán a tu panel y a tu correo.',
        ],
        'rechazada' => [
            'label' => 'Solicitud revisada',
            'title' => 'No pudimos aprobar tu solicitud',
            'intro' => "Hola {$user_name}. Revisamos la solicitud de {$organization_name} y por ahora no podemos publicarla.",
            'next' => 'Corrige los datos indicados y responde a este correo para que la revisemos de nuevo.',
        ],
    ][$status];
@endphp
<x-email.layout :message="$message ?? null" :label="$copy['label']" :preheader="$copy['intro']">
    <tr>
        <td class="fc-pad" style="padding:36px 32px 8px 32px;">
            <h1 class="fc-h1" style="margin:0 0 18px 0;font-size:28px;line-height:36px;font-weight:700;color:#FFFFFF;">{{ $copy['title'] }}</h1>
            <p style="margin:0 0 16px 0;font-size:15px;line-height:24px;color:#B7C6DB;">{{ $copy['intro'] }}</p>
            @if ($status === 'rechazada' && $reason)
                <p style="margin:0 0 16px 0;padding:14px 16px;border-radius:10px;background-color:#1A2440;font-size:14px;line-height:22px;color:#E8EEF8;">
                    <span style="color:#8193AF;">Motivo:</span> {{ $reason }}
                </p>
            @endif
            <p style="margin:0;font-size:15px;line-height:24px;color:#B7C6DB;">{{ $copy['next'] }}</p>
        </td>
    </tr>
    <tr>
        <td class="fc-pad" style="padding:22px 32px 32px 32px;">
            @if ($status === 'aprobada')
                <x-email.button :href="$booking_url">Ver mi página de reservas &rarr;</x-email.button>
            @else
                <x-email.button :href="$panel_url">Ir a mi panel &rarr;</x-email.button>
            @endif
        </td>
    </tr>
</x-email.layout>
