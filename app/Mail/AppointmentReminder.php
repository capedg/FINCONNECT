<?php

namespace App\Mail;

use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/** Recordatorio al cliente el día anterior a su cita (misma plantilla que la confirmación). */
class AppointmentReminder extends AppointmentConfirmed
{
    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Recordatorio: tu cita es mañana · ' . $this->appointment->service->nombre);
    }

    public function content(): Content
    {
        $data = $this->viewData();

        return new Content(view: 'emails.appointment-confirmation', with: $data + [
            'heading' => 'Tu cita es mañana',
            'intro' => "Hola {$data['user_name']}. Te recordamos tu sesión de consultoría a las {$data['appointment_time']}.",
            'preheader' => "Mañana a las {$data['appointment_time']}: {$data['service_name']} con {$data['consultant_name']}.",
        ]);
    }
}
