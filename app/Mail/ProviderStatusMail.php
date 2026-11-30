<?php

namespace App\Mail;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/** Avisos al prestador sobre su solicitud: recibida, aprobada o rechazada. */
class ProviderStatusMail extends Mailable
{
    use Queueable, SerializesModels;

    public const RECIBIDA = 'recibida';
    public const APROBADA = 'aprobada';
    public const RECHAZADA = 'rechazada';

    public function __construct(public Organization $organization, public string $status, public string $recipientName) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: match ($this->status) {
            self::APROBADA => 'Tu cuenta en Fincconect fue aprobada',
            self::RECHAZADA => 'Revisamos tu solicitud en Fincconect',
            default => 'Recibimos tu solicitud en Fincconect',
        });
    }

    public function content(): Content
    {
        return new Content(view: 'emails.provider-status', with: [
            'status' => $this->status,
            'user_name' => $this->recipientName,
            'organization_name' => $this->organization->nombre,
            'reason' => $this->organization->motivo_rechazo,
            'panel_url' => route('dashboard'),
            'booking_url' => route('booking.show', $this->organization->slug),
        ]);
    }
}
