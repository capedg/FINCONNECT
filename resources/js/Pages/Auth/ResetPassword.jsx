import { Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import AuthCardShell, { ACCENTS, CardHeading, Notice, PrimaryButton, secondaryButtonStyle } from '@/Components/Auth/AuthCardShell';
import { ArrowRightIcon, EyeToggle, Field, LockIcon, MailIcon, PasswordStrength } from './AuthLanding';

export default function ResetPassword({ token, email }) {
    const accent = ACCENTS.client;
    const [showPwd, setShowPwd] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email: email ?? '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const mismatch = data.password_confirmation !== '' && data.password !== data.password_confirmation;
    const ready = !processing && data.password.length >= 8 && data.password === data.password_confirmation;

    return (
        <AuthCardShell
            title="Crea una contraseña nueva"
            pageTitle="Restablecer contraseña"
            subtitle="Después podrás entrar con ella a tu cuenta"
            icon={<LockIcon size={28} />}
            accent={accent}
            back={{ href: route('login'), label: 'Volver al login' }}
        >
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <CardHeading title="Elige una contraseña segura">
                    Usa al menos 8 caracteres. Combinar mayúsculas, números y símbolos la hace más difícil de adivinar.
                </CardHeading>

                {errors.email && email && (
                    <Notice tone="error">
                        {errors.email}{' '}
                        <Link href={route('password.request')} style={{ color: 'inherit', fontWeight: 600 }}>Pide un enlace nuevo</Link>.
                    </Notice>
                )}

                <Field id="email" type="email" label="Correo electrónico"
                    value={data.email} onChange={v => setData('email', v)}
                    error={email ? null : errors.email} accent={accent.color} icon={<MailIcon />} />

                <Field id="password" type={showPwd ? 'text' : 'password'} label="Contraseña nueva"
                    value={data.password} onChange={v => setData('password', v)}
                    error={errors.password} accent={accent.color} icon={<LockIcon />}
                    right={<EyeToggle show={showPwd} onToggle={() => setShowPwd(s => !s)} />} />
                <PasswordStrength value={data.password} />

                <Field id="password_confirmation" type={showPwd ? 'text' : 'password'} label="Confirmar contraseña"
                    value={data.password_confirmation} onChange={v => setData('password_confirmation', v)}
                    error={errors.password_confirmation ?? (mismatch ? 'Las contraseñas no coinciden.' : null)}
                    accent={accent.color} icon={<LockIcon />} />

                <PrimaryButton accent={accent} enabled={ready}>
                    {processing ? 'Guardando...' : <><span>Guardar contraseña</span><ArrowRightIcon /></>}
                </PrimaryButton>

                <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '4px 0' }} />

                <Link href={route('login')} className="al-sec-btn" style={secondaryButtonStyle}>
                    ¿La recordaste? <span style={{ color: accent.color, fontWeight: 600 }}>Inicia sesión</span>
                </Link>
            </form>
        </AuthCardShell>
    );
}
