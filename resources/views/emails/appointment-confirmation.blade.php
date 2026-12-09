{{--
    Variables: $user_name, $service_name, $appointment_date, $appointment_time, $consultant_name,
               $appointment_type, $appointment_location (nullable), $confirmation_url, $calendar_url, $booking_code
    Opcionales (el recordatorio las cambia): $heading, $intro, $preheader
--}}
<x-email.layout :message="$message ?? null" label="Tu cita" :preheader="$preheader ?? 'Tu cita de ' . $service_name . ' quedó agendada para el ' . $appointment_date . '.'">
    <tr>
        <td class="fc-pad" style="padding:36px 32px 8px 32px;">
            <h1 class="fc-h1" style="margin:0 0 18px 0;font-size:28px;line-height:36px;font-weight:700;color:#FFFFFF;">{{ $heading ?? '¡Tu cita está confirmada!' }}</h1>
            <p style="margin:0 0 22px 0;font-size:15px;line-height:24px;color:#B7C6DB;">{{ $intro ?? "Hola {$user_name}. Tu sesión de consultoría quedó agendada." }}</p>
            <x-email.appointment-card
                :service="$service_name"
                :date="$appointment_date"
                :time="$appointment_time"
                :consultant="$consultant_name"
                :type="$appointment_type"
                :location="$appointment_location" />
            <p style="margin:12px 0 0 0;font-size:12px;line-height:18px;color:#6B7F9E;">Código de reserva: <span style="color:#CBD5E1;font-weight:600;letter-spacing:.5px;">{{ $booking_code }}</span></p>
        </td>
    </tr>
    <tr>
        <td class="fc-pad" style="padding:22px 32px 0 32px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" class="fc-btn-table">
                <tr>
                    <td class="fc-stack" style="padding:0 10px 0 0;"><x-email.button :href="$confirmation_url">Ver los detalles de mi cita &rarr;</x-email.button></td>
                    <td class="fc-stack"><x-email.button :href="$calendar_url" variant="secondary">Agregar al calendario</x-email.button></td>
                </tr>
            </table>
        </td>
    </tr>
    <tr>
        <td class="fc-pad" style="padding:24px 32px 32px 32px;">
            <x-email.info-box>Si necesitas reprogramar o cancelar tu cita, puedes hacerlo desde tu panel.</x-email.info-box>
        </td>
    </tr>
</x-email.layout>
