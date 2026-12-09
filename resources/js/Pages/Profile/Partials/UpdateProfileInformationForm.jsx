import { Link, useForm, usePage } from '@inertiajs/react';
import { Field, SavedNote, Section } from './ui';

export default function UpdateProfileInformation({ mustVerifyEmail, emailVerified, status }) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful, isDirty } = useForm({
        nombre: user.nombre ?? '',
        email: user.email ?? '',
        telefono: user.telefono ?? '',
    });

    const emailChanging = data.email.trim().toLowerCase() !== (user.email ?? '').toLowerCase();

    const submit = (e) => {
        e.preventDefault();
        patch(route('profile.update'), { preserveScroll: true });
    };

    return (
        <Section title="Datos personales" description="Así te ven los demás usuarios de la organización.">
            <form onSubmit={submit} className="space-y-5">
                <Field id="nombre" label="Nombre completo" value={data.nombre} onChange={(e) => setData('nombre', e.target.value)}
                    error={errors.nombre} required autoComplete="name" />

                <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="email" type="email" label="Correo electrónico" value={data.email} onChange={(e) => setData('email', e.target.value)}
                        error={errors.email} required autoComplete="email"
                        hint={emailChanging && mustVerifyEmail ? 'Te enviaremos un enlace para confirmar el correo nuevo.' : undefined} />
                    <Field id="telefono" type="tel" label="Teléfono" value={data.telefono} onChange={(e) => setData('telefono', e.target.value)}
                        error={errors.telefono} autoComplete="tel" placeholder="+57 300 000 0000" />
                </div>

                {mustVerifyEmail && !emailVerified && (
                    <div className="rounded-lg px-4 py-3 text-sm" style={{ background: 'var(--fa-warn-soft)', color: 'var(--fa-warn)' }}>
                        {status === 'verification-link-sent' ? (
                            'Te enviamos un enlace nuevo para confirmar tu correo.'
                        ) : (
                            <>
                                Tu correo todavía no está confirmado.{' '}
                                <Link href={route('verification.send')} method="post" as="button" className="font-semibold underline underline-offset-2">
                                    Reenviar el enlace
                                </Link>
                            </>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-4">
                    <button type="submit" className="pf-btn pf-btn-primary" disabled={processing || !isDirty}>
                        {processing ? 'Guardando…' : 'Guardar cambios'}
                    </button>
                    <SavedNote show={recentlySuccessful} />
                </div>
            </form>
        </Section>
    );
}
