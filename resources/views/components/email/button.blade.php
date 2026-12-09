@props(['href', 'variant' => 'primary'])
@php($primary = $variant === 'primary')
<table role="presentation" class="fc-btn-table" cellpadding="0" cellspacing="0" border="0" style="margin:0;">
    <tr>
        <td class="fc-btn-td" align="center" bgcolor="{{ $primary ? '#2563EB' : '#0B1A30' }}" style="border-radius:10px;background-color:{{ $primary ? '#2563EB' : '#0B1A30' }};{{ $primary ? '' : 'border:1px solid #2B4A75;' }}">
            <!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="{{ $href }}" style="height:46px;v-text-anchor:middle;width:280px;" arcsize="22%" stroke="{{ $primary ? 'f' : 't' }}" strokecolor="#2B4A75" fillcolor="{{ $primary ? '#2563EB' : '#0B1A30' }}"><w:anchorlock/><center style="color:#FFFFFF;font-family:Arial,sans-serif;font-size:15px;font-weight:bold;">{{ $slot }}</center></v:roundrect><![endif]-->
            <!--[if !mso]><!-->
            <a href="{{ $href }}" target="_blank" style="display:inline-block;padding:14px 24px;font-size:15px;line-height:18px;font-weight:700;color:{{ $primary ? '#FFFFFF' : '#CFE3FF' }};text-decoration:none;border-radius:10px;">{{ $slot }}</a>
            <!--<![endif]-->
        </td>
    </tr>
</table>
