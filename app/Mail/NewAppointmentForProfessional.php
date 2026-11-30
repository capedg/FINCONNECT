<?php

namespace App\Mail;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Carbon;

/** Aviso al consultor: un cliente reservó una cita con él. */
class NewAppointmentForProfessional extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Appointment $appointment)
    {
        $this->appointment->loadMissing(['service', 'professional', 'client']);
    }

    public function envelope(): Envelope
    {
        $a = $this->appointment;
        $when = Carbon::parse($a->fecha->format('Y-m-d') . ' ' . $a->hora_inicio)->locale('es')->translatedFormat('j M, g:i a');

        return new Envelope(subject: "Nueva cita: {$a->client->nombre} · {$when}");
    }

    public function content(): Content
    {
        $a = $this->appointment;
        $start = Carbon::parse($a->fecha->format('Y-m-d') . ' ' . $a->hora_inicio)->locale('es');

        return new Content(view: 'emails.new-appointment-professional', with: [
            'professional_name' => strtok($a->professional->nombre, ' '),
            'client_name' => $a->client->nombre,
            'client_email' => $a->client->email,
            'client_notes' => $a->notas_cliente,
            'service_name' => $a->service->nombre,
            'appointment_date' => ucfirst($start->translatedFormat('l, j \d\e F')),
            'appointment_time' => $start->translatedFormat('g:i a'),
            'appointment_type' => $a->modalidad === 'presencial' ? 'Presencial' : 'Videollamada',
            'appointment_location' => $a->ubicacion_o_enlace,
            'agenda_url' => route('professional.agenda'),
        ]);
    }
}
