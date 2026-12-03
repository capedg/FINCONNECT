@props(['preheader' => '', 'label' => '', 'message' => null])
<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>{{ $preheader }}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<style>
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
    a { color: #22D3EE; }
    @media only screen and (max-width: 620px) {
        .fc-container { width: 100% !important; }
        .fc-pad { padding-left: 20px !important; padding-right: 20px !important; }
        .fc-h1 { font-size: 24px !important; line-height: 31px !important; }
        .fc-btn-table { width: 100% !important; }
        .fc-btn-td a { display: block !important; }
        .fc-stack { display: block !important; width: 100% !important; padding: 0 0 10px 0 !important; }
    }
</style>
</head>
<body style="margin:0;padding:0;background-color:#040B16;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#040B16;">{{ $preheader }}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#040B16" style="background-color:#040B16;">
    <tr>
        <td align="center" style="padding:32px 12px;">
            <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
            <table role="presentation" class="fc-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background-color:#0B1A30;border:1px solid #1B2E4D;border-radius:16px;overflow:hidden;" bgcolor="#0B1A30">
                <x-email.header :label="$label" />
                {{ $slot }}
                <x-email.footer>{{ $footerNote ?? '' }}</x-email.footer>
            </table>
            <!--[if mso]></td></tr></table><![endif]-->
        </td>
    </tr>
</table>
</body>
</html>
