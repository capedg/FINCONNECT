@props(['label' => ''])
<tr>
    <td align="center" bgcolor="#071426" class="fc-pad" style="background-color:#071426;border-bottom:2px solid #22D3EE;padding:44px 32px 30px 32px;">
        <x-email.logo :width="280" style="margin:0 auto;" />
        @if ($label)
            <p style="margin:22px 0 0 0;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#7DD3FC;font-weight:600;">{{ $label }}</p>
        @endif
    </td>
</tr>
