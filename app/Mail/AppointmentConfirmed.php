<?php

namespace App\Mail;

use App\Models\Appointment;
use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;

class AppointmentConfirmed extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Appointment $appointment)
    {
        $this->appointment->loadMissing(['service', 'professional', 'client']);
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Tu cita está confirmada · ' . $this->appointment->service->nombre);
    }

    public function content(): Content
    {
        return new Content(view: 'emails.appointment-confirmation', with: $this->viewData());
    }

    /** Datos de la cita para la plantilla; el recordatorio los reutiliza y agrega su propio texto. */
    protected function viewData(): array
    {
        $a = $this->appointment;
        $start = Carbon::parse($a->fecha->format('Y-m-d') . ' ' . $a->hora_inicio)->locale('es');
        $end = Carbon::parse($a->fecha->format('Y-m-d') . ' ' . $a->hora_fin);

        return [
            'user_name'            => $a->client->nombre,
            'service_name'         => $a->service->nombre,
            'appointment_date'     => ucfirst($start->translatedFormat('l, j \d\e F')),
            'appointment_time'     => $start->translatedFormat('g:i a'),
            'consultant_name'      => $a->professional->nombre,
            'appointment_type'     => $a->modalidad === 'presencial' ? 'Presencial' : 'Videollamada',
            'appointment_location' => $a->ubicacion_o_enlace,
            'booking_code'         => $a->codigo_reserva,
            'confirmation_url'     => route('booking.success', ['slug' => Organization::withoutGlobalScopes()->findOrFail($a->organizacion_id)->slug, 'code' => $a->codigo_reserva]),
            'calendar_url'         => $this->googleCalendarUrl($start, $end),
        ];
    }

    private function googleCalendarUrl(Carbon $start, Carbon $end): string
    {
        $a = $this->appointment;

        return 'https://calendar.google.com/calendar/render?' . http_build_query([
            'action'   => 'TEMPLATE',
            'text'     => $a->service->nombre . ' con ' . $a->professional->nombre,
            'dates'    => $start->format('Ymd\THis') . '/' . $end->format('Ymd\THis'),
            'ctz'      => config('app.timezone'),
            'details'  => 'Código de reserva: ' . $a->codigo_reserva,
            'location' => $a->ubicacion_o_enlace ?? '',
        ]);
    }
}
