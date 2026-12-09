@props(['service', 'date', 'time', 'consultant', 'type', 'location' => null, 'personLabel' => 'Consultor'])
@php($rows = array_filter([
    ['📅', 'Fecha', $date],
    ['🕐', 'Hora', $time],
    ['👤', $personLabel, $consultant],
    [$type === 'Presencial' ? '📍' : '💻', 'Modalidad', $type],
    $location ? ['🔗', $type === 'Presencial' ? 'Lugar' : 'Enlace', $location] : null,
]))
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0E2442" style="background-color:#0E2442;border:1px solid #23406A;border-radius:14px;">
    <tr>
        <td style="padding:20px 22px 6px 22px;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;color:#22D3EE;font-weight:700;">
            {{ $service }}
        </td>
    </tr>
    <tr>
        <td style="padding:6px 22px 18px 22px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                @foreach ($rows as [$icon, $label, $value])
                    <tr>
                        <td width="30" valign="top" style="padding:7px 0;font-size:16px;line-height:22px;" aria-hidden="true">{{ $icon }}</td>
                        <td valign="top" style="padding:7px 0;font-size:15px;line-height:22px;color:#E6EDF7;">
                            <span style="color:#8193AF;font-size:13px;">{{ $label }}:</span> {{ $value }}
                        </td>
                    </tr>
                @endforeach
            </table>
        </td>
    </tr>
</table>
