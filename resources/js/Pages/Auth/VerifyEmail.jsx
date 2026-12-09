import { Link, useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import AuthCardShell, { ACCENTS, CardHeading, Notice, PrimaryButton, secondaryButtonStyle } from '@/Components/Auth/AuthCardShell';
import { MailIcon } from './AuthLanding';

const RESEND_COOLDOWN = 60;

export default function VerifyEmail({ status }) {
    const user = usePage().props.auth?.user;
    const isPro = user?.rol === 'professional';
    const accent = isPro ? ACCENTS.pro : ACCENTS.client;
    const stepLabels = isPro
        ? ['Tus datos', 'Especialidad', 'Contraseña', 'Confirmar correo']
        : ['Tus datos', 'Contraseña', 'Confirmar correo'];

    const linkSent = status === 'verification-link-sent';
    const [cooldown, setCooldown] = useState(0);
    const { post, processing } = useForm({});

    useEffect(() => {
        if (linkSent) setCooldown(RESEND_COOLDOWN);
    }, [linkSent]);

    useEffect(() => {
        if (cooldown <= 0) return;
        const t = setTimeout(() => setCooldown(c => c - 1), 1000);
        return () => clearTimeout(t);
    }, [cooldown]);

    const resend = (e) => {
        e.preventDefault();
        post(route('verification.send'), { preserveScroll: true });
    };

    return (
        <AuthCardShell
            title="Confirma tu correo"
            icon={<MailIcon size={28} />}
            accent={accent}
            subtitle={<>Último paso para activar tu <span style={{ color: accent.color }}>{isPro ? 'cuenta profesional' : 'cuenta de cliente'}</span></>}
            aboveCard={<CompletedSteps labels={stepLabels} color={accent.color} compact={isPro} />}
        >
            <form onSubmit={resend} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <CardHeading title="Revisa tu bandeja de entrada">
                    Enviamos un enlace de activación a{' '}
                    <span style={{ color: accent.color, fontWeight: 600, overflowWrap: 'anywhere' }}>{user?.email}</span>.
                    Ábrelo para entrar a tu panel.
                </CardHeading>

                {linkSent && <Notice>Te enviamos un enlace nuevo. Puede tardar un par de minutos.</Notice>}

                <p style={{ fontSize: 12, lineHeight: 1.6, color: 'rgba(255,255,255,0.38)', margin: 0 }}>
                    ¿No lo ves? Revisa las carpetas de spam y promociones. El enlace vence en 60 minutos.
                </p>

                <PrimaryButton accent={accent} enabled={!processing && cooldown === 0}>
                    {processing ? 'Enviando...' : cooldown > 0 ? `Reenviar en ${cooldown} s` : 'Reenviar correo'}
                </PrimaryButton>

                <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '4px 0' }} />

                <Link href={route('logout')} method="post" as="button" className="al-sec-btn" style={secondaryButtonStyle}>
                    ¿Correo equivocado? <span style={{ color: accent.color, fontWeight: 600 }}>Cerrar sesión</span>
                </Link>
            </form>
        </AuthCardShell>
    );
}

function CompletedSteps({ labels, color, compact }) {
    return (
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', marginBottom: 36 }}>
            {labels.map((label, i) => {
                const current = i === labels.length - 1;
                return (
                    <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7 }}>
                            <div style={{
                                width: 34, height: 34, borderRadius: '50%',
                                background: current ? `${color}22` : color,
                                border: `2px solid ${color}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: 13, fontWeight: 700, color: current ? color : '#fff',
                            }}>
                                {current ? i + 1 : '✓'}
                            </div>
                            <span style={{ fontSize: 11, color, whiteSpace: 'nowrap' }}>{label}</span>
                        </div>
                        {!current && (
                            <div style={{ width: compact ? 32 : 56, height: 2, margin: '0 4px 20px', background: color, flexShrink: 0 }} />
                        )}
                    </div>
                );
            })}
        </div>
    );
}
