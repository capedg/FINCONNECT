<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        // Contraseñas: mínimo 8 con letras y números; en producción además se rechazan las filtradas en brechas conocidas
        Password::defaults(function () {
            $rule = Password::min(8)->letters()->numbers();

            return $this->app->isProduction() ? $rule->uncompromised() : $rule;
        });

        VerifyEmail::toMailUsing(function ($notifiable, string $url) {
            return (new MailMessage)
                ->subject('Confirma tu correo y activa tu cuenta')
                ->view('emails.welcome', [
                    'user_name'              => $notifiable->nombre,
                    'company_name'           => $notifiable->organization?->nombre,
                    'role'                   => $notifiable->rol,
                    'email_confirmation_url' => $url,
                    'expire_minutes'         => config('auth.verification.expire', 60),
                ]);
        });

        ResetPassword::toMailUsing(function ($notifiable, string $token) {
            $email = $notifiable->getEmailForPasswordReset();

            return (new MailMessage)
                ->subject('Restablece tu contraseña')
                ->view('emails.password-reset', [
                    'user_email'         => $email,
                    'reset_password_url' => route('password.reset', ['token' => $token, 'email' => $email]),
                    'request_date'       => Carbon::now()->locale('es')->translatedFormat('j \d\e F \d\e Y, g:i a'),
                    'request_location'   => null,
                    'expire_minutes'     => config('auth.passwords.' . config('auth.defaults.passwords') . '.expire', 60),
                ]);
        });
    }
}
