import { useForm } from '@inertiajs/react';
import { useRef } from 'react';
import { Field, SavedNote, Section } from './ui';

export default function UpdatePasswordForm() {
    const passwordInput = useRef();
    const currentPasswordInput = useRef();

    const { data, setData, errors, put, reset, processing, recentlySuccessful } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const mismatch = data.password_confirmation !== '' && data.password !== data.password_confirmation;

    const updatePassword = (e) => {
        e.preventDefault();
        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errs) => {
                if (errs.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }
                if (errs.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <Section title="Contraseña" description="Usa al menos 8 caracteres. Una frase larga es más segura y fácil de recordar.">
            <form onSubmit={updatePassword} className="space-y-5">
                <Field id="current_password" type="password" revealable label="Contraseña actual" inputRef={currentPasswordInput}
                    value={data.current_password} onChange={(e) => setData('current_password', e.target.value)}
                    error={errors.current_password} autoComplete="current-password" />

                <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="password" type="password" revealable label="Contraseña nueva" inputRef={passwordInput}
                        value={data.password} onChange={(e) => setData('password', e.target.value)}
                        error={errors.password} autoComplete="new-password" />
                    <Field id="password_confirmation" type="password" revealable label="Confirmar contraseña nueva"
                        value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)}
                        error={errors.password_confirmation ?? (mismatch ? 'Las contraseñas no coinciden.' : undefined)} autoComplete="new-password" />
                </div>

                <div className="flex items-center gap-4">
                    <button type="submit" className="pf-btn pf-btn-primary"
                        disabled={processing || !data.current_password || data.password.length < 8 || mismatch}>
                        {processing ? 'Guardando…' : 'Cambiar contraseña'}
                    </button>
                    <SavedNote show={recentlySuccessful}>Contraseña actualizada</SavedNote>
                </div>
            </form>
        </Section>
    );
}
