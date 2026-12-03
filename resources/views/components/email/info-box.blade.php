@props(['variant' => 'info'])
@php
    $tones = [
        'info'    => ['bg' => '#0E2442', 'border' => '#22D3EE', 'text' => '#CFE8F7'],
        'warning' => ['bg' => '#2A1D0B', 'border' => '#F59E0B', 'text' => '#FDE7C2'],
    ];
    $t = $tones[$variant] ?? $tones['info'];
@endphp
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0;">
    <tr>
        <td bgcolor="{{ $t['bg'] }}" style="background-color:{{ $t['bg'] }};border-left:3px solid {{ $t['border'] }};padding:14px 16px;font-size:14px;line-height:21px;color:{{ $t['text'] }};">
            {{ $slot }}
        </td>
    </tr>
</table>
