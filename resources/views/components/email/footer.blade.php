@php($links = array_filter([
    'Política de privacidad' => config('email_assets.links.privacy'),
    'Términos y condiciones' => config('email_assets.links.terms'),
    'Soporte'                => config('email_assets.links.support'),
]))
<tr>
    <td class="fc-pad" bgcolor="#071426" style="background-color:#071426;border-top:1px solid #1B2E4D;padding:28px 32px;">
        <x-email.logo :width="110" />
        <p style="margin:12px 0 2px 0;font-size:13px;line-height:19px;color:#CBD5E1;font-weight:600;">Portal de Consultorías</p>
        <p style="margin:0 0 16px 0;font-size:13px;line-height:19px;color:#8193AF;">Conectamos personas con el asesoramiento que necesitan.</p>
        @if (trim($slot) !== '')
            <p style="margin:0 0 16px 0;font-size:12px;line-height:18px;color:#8193AF;">{{ $slot }}</p>
        @endif
        @if ($links)
            <p style="margin:0;font-size:12px;line-height:18px;color:#6B7F9E;">
                @foreach ($links as $text => $url)
                    <a href="{{ $url }}" style="color:#8193AF;text-decoration:underline;">{{ $text }}</a>@if (! $loop->last)&nbsp;&nbsp;·&nbsp;&nbsp;@endif
                @endforeach
            </p>
        @endif
    </td>
</tr>
