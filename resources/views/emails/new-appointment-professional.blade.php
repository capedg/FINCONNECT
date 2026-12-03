{{--
    Aviso al consultor de una nueva reserva.
    Variables: $professional_name, $client_name, $client_email, $client_notes (nullable), $service_name,
               $appointment_date, $appointment_time, $appointment_type, $appointment_location (nullable), $agenda_url
--}}
<x-email.layout :message="$message ?? null" label="Nueva cita" :preheader="$client_name . ' reservó ' . $service_name . ' para el ' . $appointment_date . '.'">
    <tr>
        <td class="fc-pad" style="padding:36px 32px 8px 32px;">
            <h1 class="fc-h1" style="margin:0 0 18px 0;font-size:28px;line-height:36px;font-weight:700;color:#FFFFFF;">Tienes una nueva cita</h1>
            <p style="margin:0 0 22px 0;font-size:15px;line-height:24px;color:#B7C6DB;">Hola {{ $professional_name }}. {{ $client_name }} reservó una sesión contigo.</p>
            <x-email.appointment-card
                :service="$service_name"
                :date="$appointment_date"
                :time="$appointment_time"
                :consultant="$client_name . ' (' . $client_email . ')'"
                person-label="Cliente"
                :type="$appointment_type"
                :location="$appointment_location" />
            @if ($client_notes)
                <p style="margin:14px 0 0 0;font-size:14px;line-height:22px;color:#B7C6DB;"><span style="color:#8193AF;">Nota del cliente:</span> {{ $client_notes }}</p>
            @endif
        </td>
    </tr>
    <tr>
        <td class="fc-pad" style="padding:22px 32px 32px 32px;">
            <x-email.button :href="$agenda_url">Ver mi agenda &rarr;</x-email.button>
        </td>
    </tr>
</x-email.layout>
