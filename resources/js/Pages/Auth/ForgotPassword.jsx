import { Link, useForm } from '@inertiajs/react';
import AuthCardShell, { ACCENTS, CardHeading, Notice, PrimaryButton, secondaryButtonStyle } from '@/Components/Auth/AuthCardShell';
import { ArrowRightIcon, Field, MailIcon } from './AuthLanding';

export default function ForgotPassword({ status }) {
    const accent = ACCENTS.client;
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'), { preserveScroll: true });
    };

    return (
        <AuthCardShell
            title="¿Olvidaste tu contraseña?"
            pageTitle="Recuperar contraseña"
            subtitle="Te ayudamos a recuperar el acceso a tu cuenta"
            icon={<KeyIcon />}
            accent={accent}
            back={{ href: route('login'), label: 'Volver al login' }}
        >
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <CardHeading title="Recibe un enlace por correo">
                    Escribe el correo con el que te registraste y te enviaremos un enlace para crear una contraseña nueva.
                </CardHeading>

                {status && <Notice>{status} Revisa también spam y promociones.</Notice>}

                <Field id="email" type="email" label="Correo electrónico"
                    value={data.email} onChange={v => setData('email', v)}
                    error={errors.email} accent={accent.color} icon={<MailIcon />} />

                <PrimaryButton accent={accent} enabled={!processing && data.email.trim() !== ''}>
                    {processing ? 'Enviando...' : <><span>Enviar enlace</span><ArrowRightIcon /></>}
                </PrimaryButton>

                <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '4px 0' }} />

                <Link href={route('login')} className="al-sec-btn" style={secondaryButtonStyle}>
                    ¿Ya la recordaste? <span style={{ color: accent.color, fontWeight: 600 }}>Inicia sesión</span>
                </Link>
            </form>
        </AuthCardShell>
    );
}

function KeyIcon() {
    return (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="7.5" cy="15.5" r="4.5" />
            <path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2" />
        </svg>
    );
}
