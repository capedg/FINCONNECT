import { Head, Link, useForm } from '@inertiajs/react';
import { useState, useEffect, useCallback } from 'react';
import { ButtonDots, PageLoader } from '@/Components/Auth/SubmitLoader';

// ============================================================
// LOGO — reemplaza la ruta con tu imagen de logo
// Coloca el archivo en: public/imagenes/logo.png
// Si no hay imagen, se muestra el ícono + texto como fallback
// ============================================================
const LOGO_IMAGE = '/imagenes/logo.png';

// Pantalla de selección de rol (landing)
const ROLE_IMAGES = {
    client:     '/imagenes/oficina.jpg',
    consultant: '/imagenes/oficina2.jpg',
};

// Pantalla de login (fondo detrás del formulario)
export const LOGIN_IMAGES = {
    client:     '/imagenes/paisaje1.jpg',
    consultant: '/imagenes/paisaje2.jpg',
};

// ============================================================
const S = {
    LANDING:      'landing',
    CLIENT_LOGIN: 'client-login',
    PRO_LOGIN:    'pro-login',
    CLIENT_REG:   'client-reg',
    PRO_REG:      'pro-reg',
};

const AL_LIGHT_RULES = `
    .al-root        { background: #f0f4ff !important; }
    .al-mobile-panel{ background: #f0f4ff !important; }
    .al-fuse-grad   { background: linear-gradient(to bottom, transparent, #f0f4ff) !important; }
    .al-form-panel  { background: #ffffff !important; }
    .al-reg-panel   { background: #f0f4ff !important; }
    .al-h1          { color: #0d1b2e    !important; }
    .al-sub         { color: #445168    !important; }
    .al-back-btn    { color: rgba(13,27,46,0.42) !important; }
    .al-sec-btn     { color: #445168 !important; border-color: rgba(13,27,46,0.12) !important; }
    .al-label       { color: rgba(13,27,46,0.52) !important; }
    .al-fdivider > div  { background: rgba(13,27,46,0.09) !important; }
    .al-fdivider > span { color: rgba(13,27,46,0.22) !important; }
    .al-theme-btn   { background: rgba(13,27,46,0.06) !important; border-color: rgba(13,27,46,0.12) !important; color: rgba(13,27,46,0.60) !important; }
    .al-theme-btn:hover { background: rgba(13,27,46,0.11) !important; color: rgba(13,27,46,0.85) !important; }
    .al-step-card   { background: rgba(37,99,235,0.04) !important; border-color: rgba(37,99,235,0.10) !important; }
    .al-step-card h2 { color: #0d1b2e !important; }
    .al-step-card p  { color: #445168 !important; }
    .al-field-label  { color: rgba(13,27,46,0.55) !important; }
    .al-field-icon   { color: rgba(13,27,46,0.30) !important; }
    .al-field-input  { background: rgba(13,27,46,0.04) !important; color: #0d1b2e !important; border-color: rgba(13,27,46,0.14) !important; }
`;
export const AL_THEME_CSS = `
@media (prefers-color-scheme: light) {
    html:not([data-theme="dark"]) { ${AL_LIGHT_RULES} }
}
html[data-theme="light"] { ${AL_LIGHT_RULES} }
`;

export default function AuthLanding({ canResetPassword, status }) {
    const [screen,        setScreen]        = useState(S.LANDING);
    const [hovered,       setHovered]       = useState(null);
    const [transitioning, setTransitioning] = useState(null);
    const [isDesktop,     setIsDesktop]     = useState(false);
    const [showPwd,       setShowPwd]       = useState(false);
    const [showRPwd,      setShowRPwd]      = useState(false);

    const [theme, setTheme] = useState(() => {
        if (typeof window === 'undefined') return 'dark';
        const stored = localStorage.getItem('fn-theme');
        if (stored === 'light' || stored === 'dark') return stored;
        return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    });

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('fn-theme', theme);
    }, [theme]);

    const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

    useEffect(() => {
        const check = () => setIsDesktop(window.innerWidth >= 768);
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);

    const lf = useForm({ email: '', password: '', remember: false });
    const rf = useForm({
        nombre: '', email: '', telefono: '',
        password: '', password_confirmation: '',
        rol: '', especialidad: '',
    });

    // Transition: panel expands → content fades → screen switches
    const goToLogin = useCallback((role) => {
        setTransitioning(role);
        setTimeout(() => {
            setScreen(role === 'client' ? S.CLIENT_LOGIN : S.PRO_LOGIN);
            setTransitioning(null);
        }, 520);
    }, []);

    const goTo = (s, extra = {}) => {
        if (Object.keys(extra).length) rf.setData({ ...rf.data, ...extra });
        setScreen(s);
    };

    const submitLogin = (e) => {
        e.preventDefault();
        lf.post(route('login'), { onFinish: () => lf.reset('password'), preserveState: true });
    };

    const submitRegister = (e) => {
        e.preventDefault();
        rf.post(route('register'), {
            onFinish: () => rf.reset('password', 'password_confirmation'),
            preserveState: true,
        });
    };

    const clientFlex = (() => {
        if (transitioning === 'client') return 2.2;
        if (transitioning === 'pro')    return 0.1;
        if (!isDesktop) return 1;
        if (hovered === 'pro')    return 0.6;
        if (hovered === 'client') return 1.4;
        return 1;
    })();

    const proFlex = (() => {
        if (transitioning === 'pro')    return 2.2;
        if (transitioning === 'client') return 0.1;
        if (!isDesktop) return 1;
        if (hovered === 'client') return 0.6;
        if (hovered === 'pro')    return 1.4;
        return 1;
    })();

    const isLanding = screen === S.LANDING;

    return (
        <>
            <Head title="Portal de Consultorías" />
            {/* eslint-disable-next-line react/no-danger */}
            <style dangerouslySetInnerHTML={{ __html: AL_THEME_CSS }} />
            <PageLoader show={lf.processing} />

            {/* Floating theme toggle */}
            <button
                className="al-theme-btn"
                onClick={toggleTheme}
                aria-label={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
                style={{
                    position: 'fixed', top: 18, right: 18, zIndex: 200,
                    width: 36, height: 36, borderRadius: '50%',
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: 'rgba(255,255,255,0.65)',
                    transition: 'background .18s, border-color .18s, color .18s',
                }}
            >
                {theme === 'light' ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                    </svg>
                ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                    </svg>
                )}
            </button>

            {/* ROOT: 100vw × 100vh */}
            <div className="al-root" style={{
                position: 'fixed', inset: 0,
                width: '100vw', height: '100vh',
                overflow: 'hidden',
                background: '#060d1a',
            }}>
                {/* ── HEADER: solo en desktop landing ── */}
                {isLanding && isDesktop && (
                    <header style={{
                        position: 'absolute', top: 0, left: 0, right: 0,
                        zIndex: 50,
                        display: 'flex', alignItems: 'center',
                        padding: '20px 32px',
                        background: 'linear-gradient(180deg, rgba(0,0,0,0.60) 0%, transparent 100%)',
                        pointerEvents: 'none',
                        animation: 'al-fade-up .5s .08s cubic-bezier(.16,1,.3,1) both',
                    }}>
                        <div style={{ pointerEvents: 'auto' }}>
                            <LogoMark />
                        </div>
                    </header>
                )}

                {/* ── LANDING: dos paneles full screen ── */}
                {isLanding && isDesktop && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'row' }}>
                        {/* PANEL CLIENTE */}
                        <RolePanel
                            imageUrl={ROLE_IMAGES.client}
                            overlay="linear-gradient(180deg, rgba(8,25,60,0.20) 0%, rgba(8,25,60,0.94) 100%)"
                            flex={clientFlex}
                            isHovered={hovered === 'client'}
                            isTransitioning={transitioning === 'client'}
                            onEnter={() => setHovered('client')}
                            onLeave={() => setHovered(null)}
                            onClick={() => goToLogin('client')}
                            enterFrom="left"
                        >
                            <PanelContent
                                iconBg="rgba(37,99,235,0.22)"
                                iconBorder="rgba(37,99,235,0.55)"
                                icon={<UserIcon size={32} />}
                                title={<>¿Buscas una{' '}<span style={{ color: '#93C5FD' }}>asesoría<br />personalizada</span>?</>}
                                desc="Encuentra profesionales y servicios de consultoría adaptados a tus necesidades."
                                btnColor="#2563EB"
                                btnGlow="rgba(37,99,235,0.55)"
                                isHovered={hovered === 'client'}
                                enterDelay={0.28}
                                tags={[
                                    { label: 'Finanzas',  icon: <FinanceIcon /> },
                                    { label: 'Negocios',  icon: <BusinessIcon /> },
                                    { label: 'Salud',     icon: <HealthIcon /> },
                                    { label: 'Educación', icon: <EducationIcon /> },
                                    { label: 'Otros',     icon: <MoreIcon /> },
                                ]}
                            />
                        </RolePanel>

                        {/* DIVISOR */}
                        <div style={{ width: 1, height: '100%', flexShrink: 0, background: 'rgba(255,255,255,0.15)', zIndex: 10, animation: 'al-fade-up .5s .35s cubic-bezier(.16,1,.3,1) both' }} />

                        {/* PANEL CONSULTOR */}
                        <RolePanel
                            imageUrl={ROLE_IMAGES.consultant}
                            overlay="linear-gradient(180deg, rgba(0,50,42,0.18) 0%, rgba(0,60,55,0.94) 100%)"
                            flex={proFlex}
                            isHovered={hovered === 'pro'}
                            isTransitioning={transitioning === 'pro'}
                            onEnter={() => setHovered('pro')}
                            onLeave={() => setHovered(null)}
                            onClick={() => goToLogin('pro')}
                            enterFrom="right"
                        >
                            <PanelContent
                                iconBg="rgba(20,184,166,0.22)"
                                iconBorder="rgba(20,184,166,0.55)"
                                icon={<BriefcaseIcon size={32} />}
                                title={<>¿Eres{' '}<span style={{ color: '#5EEAD4' }}>consultor</span>?</>}
                                desc="Ofrece tus servicios, conecta con clientes y haz crecer tu práctica."
                                btnColor="#14B8A6"
                                btnGlow="rgba(20,184,166,0.55)"
                                isHovered={hovered === 'pro'}
                                enterDelay={0.38}
                                tags={[
                                    { label: 'Tu perfil',   icon: <ProfileIcon /> },
                                    { label: 'Clientes',    icon: <ClientsIcon /> },
                                    { label: 'Agenda',      icon: <CalendarIcon /> },
                                    { label: 'Crecimiento', icon: <GrowthIcon /> },
                                ]}
                            />
                        </RolePanel>
                    </div>
                )}

                {/* ── LANDING MÓVIL: tarjetas verticales ── */}
                {isLanding && !isDesktop && (
                    <div style={{ position: 'absolute', inset: 0, background: '#060d1a', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>

                        {/* Header */}
                        <div style={{ padding: '32px 24px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, animation: 'al-fade-up .5s .06s cubic-bezier(.16,1,.3,1) both', flexShrink: 0 }}>
                            <LogoMark />
                            <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.38)', letterSpacing: '0.04em' }}>
                                ¿Cómo deseas continuar?
                            </p>
                        </div>

                        {/* Tarjetas */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, padding: '4px 16px 32px' }}>

                            {/* Tarjeta Cliente */}
                            <div
                                onClick={() => goToLogin('client')}
                                style={{ flex: 1, minHeight: 260, position: 'relative', borderRadius: 20, overflow: 'hidden', cursor: 'pointer', animation: 'al-from-left .6s .14s cubic-bezier(.16,1,.3,1) both' }}
                            >
                                <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${ROLE_IMAGES.client})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(8,25,60,0.15) 0%, rgba(8,25,60,0.90) 55%, rgba(8,25,60,0.97) 100%)' }} />

                                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '0 20px 22px' }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'rgba(37,99,235,0.25)', border: '1.5px solid rgba(37,99,235,0.55)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                                                <UserIcon size={20} />
                                            </div>
                                            <h2 style={{ fontSize: 22, fontWeight: 760, fontFamily: 'Syne, sans-serif', color: '#fff', margin: '0 0 6px', lineHeight: 1.15 }}>
                                                ¿Buscas una <span style={{ color: '#93C5FD' }}>asesoría</span>?
                                            </h2>
                                            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.52)', margin: '0 0 14px', lineHeight: 1.55 }}>
                                                Conecta con profesionales de consultoría adaptados a ti.
                                            </p>
                                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                                {[{ label: 'Finanzas', icon: <FinanceIcon /> }, { label: 'Negocios', icon: <BusinessIcon /> }, { label: 'Salud', icon: <HealthIcon /> }, { label: 'Educación', icon: <EducationIcon /> }].map(t => (
                                                    <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 999, padding: '4px 10px' }}>
                                                        <span style={{ color: 'rgba(255,255,255,0.6)', display: 'flex' }}>{t.icon}</span>
                                                        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', fontWeight: 500 }}>{t.label}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <button style={{ flexShrink: 0, width: 46, height: 46, borderRadius: '50%', background: '#2563EB', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 18px rgba(37,99,235,0.45)' }}>
                                            <ArrowRightIcon />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Tarjeta Consultor */}
                            <div
                                onClick={() => goToLogin('pro')}
                                style={{ flex: 1, minHeight: 260, position: 'relative', borderRadius: 20, overflow: 'hidden', cursor: 'pointer', animation: 'al-from-right .6s .22s cubic-bezier(.16,1,.3,1) both' }}
                            >
                                <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${ROLE_IMAGES.consultant})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(0,50,42,0.12) 0%, rgba(0,55,48,0.90) 55%, rgba(0,60,55,0.97) 100%)' }} />

                                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '0 20px 22px' }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'rgba(20,184,166,0.25)', border: '1.5px solid rgba(20,184,166,0.55)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                                                <BriefcaseIcon size={20} />
                                            </div>
                                            <h2 style={{ fontSize: 22, fontWeight: 760, fontFamily: 'Syne, sans-serif', color: '#fff', margin: '0 0 6px', lineHeight: 1.15 }}>
                                                ¿Eres <span style={{ color: '#5EEAD4' }}>consultor</span>?
                                            </h2>
                                            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.52)', margin: '0 0 14px', lineHeight: 1.55 }}>
                                                Ofrece tus servicios y haz crecer tu práctica profesional.
                                            </p>
                                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                                {[{ label: 'Tu perfil', icon: <ProfileIcon /> }, { label: 'Clientes', icon: <ClientsIcon /> }, { label: 'Agenda', icon: <CalendarIcon /> }, { label: 'Crecimiento', icon: <GrowthIcon /> }].map(t => (
                                                    <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 999, padding: '4px 10px' }}>
                                                        <span style={{ color: 'rgba(255,255,255,0.6)', display: 'flex' }}>{t.icon}</span>
                                                        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', fontWeight: 500 }}>{t.label}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <button style={{ flexShrink: 0, width: 46, height: 46, borderRadius: '50%', background: '#14B8A6', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 18px rgba(20,184,166,0.45)' }}>
                                            <ArrowRightIcon />
                                        </button>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                )}

                {/* ── LOGIN / REGISTRO ── */}
                {!isLanding && (
                    <div style={{
                        position: 'absolute', inset: 0,
                        overflow: 'hidden',
                    }}>
                        {(screen === S.CLIENT_LOGIN || screen === S.PRO_LOGIN) && (
                            <LoginScreen
                                isClient={screen === S.CLIENT_LOGIN}
                                form={lf}
                                onSubmit={submitLogin}
                                onBack={() => goTo(S.LANDING)}
                                onRegister={() => goTo(
                                    screen === S.CLIENT_LOGIN ? S.CLIENT_REG : S.PRO_REG,
                                    { rol: screen === S.CLIENT_LOGIN ? 'client' : 'professional' }
                                )}
                                canResetPassword={canResetPassword}
                                status={status}
                                showPwd={showPwd}
                                togglePwd={() => setShowPwd(p => !p)}
                            />
                        )}
                        {(screen === S.CLIENT_REG || screen === S.PRO_REG) && (
                            <RegisterScreen
                                isPro={screen === S.PRO_REG}
                                form={rf}
                                onSubmit={submitRegister}
                                onBack={() => goTo(screen === S.CLIENT_REG ? S.CLIENT_LOGIN : S.PRO_LOGIN)}
                                showPwd={showRPwd}
                                togglePwd={() => setShowRPwd(p => !p)}
                            />
                        )}
                    </div>
                )}
            </div>
        </>
    );
}

/* ═══════════════════════════════════════════════════════════════
   ROLE PANEL — background image + overlay + content slot
═══════════════════════════════════════════════════════════════ */
function RolePanel({ imageUrl, overlay, flex, isHovered, isTransitioning, onEnter, onLeave, onClick, children, enterFrom }) {
    const enterAnim = enterFrom === 'left'
        ? 'al-from-left .65s .04s cubic-bezier(.16,1,.3,1) both'
        : 'al-from-right .65s .12s cubic-bezier(.16,1,.3,1) both';
    return (
        <div
            style={{
                flex, minWidth: 0, minHeight: 0,
                position: 'relative', overflow: 'hidden', cursor: 'pointer',
                transition: 'flex 500ms cubic-bezier(0.22, 1, 0.36, 1)',
                animation: enterAnim,
            }}
            onMouseEnter={onEnter}
            onMouseLeave={onLeave}
            onClick={onClick}
        >
            {/* Background image — zooms on hover */}
            <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: `url(${imageUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundColor: '#0a1628',
                transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                transition: 'transform 800ms ease',
            }} />

            {/* Color overlay — blends with photo */}
            <div style={{ position: 'absolute', inset: 0, background: overlay }} />

            {/* Hover edge glow */}
            <div style={{
                position: 'absolute', inset: 0, pointerEvents: 'none',
                background: isHovered
                    ? 'radial-gradient(ellipse at 50% 80%, rgba(255,255,255,0.06) 0%, transparent 65%)'
                    : 'transparent',
                transition: 'background 500ms ease',
            }} />

            {/* Content slot — fades during transition */}
            <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
                paddingBottom: '9%',
                opacity: isTransitioning ? 0 : 1,
                transform: isTransitioning ? 'translateY(10px)' : 'translateY(0)',
                transition: 'opacity 300ms ease, transform 300ms ease',
            }}>
                {children}
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════
   PANEL CONTENT — icon, title, desc, button, tags
═══════════════════════════════════════════════════════════════ */
function PanelContent({ icon, iconBg, iconBorder, title, desc, btnColor, btnGlow, isHovered, tags, enterDelay = 0 }) {
    const d = (offset) => `al-fade-up .48s ${(enterDelay + offset).toFixed(2)}s cubic-bezier(.16,1,.3,1) both`;
    return (
        <div style={{
            padding: '0 9%',
            display: 'flex', flexDirection: 'column', gap: 18,
            maxWidth: 500,
        }}>
            {/* Icon circle */}
            <div style={{ animation: d(0) }}>
                <div style={{
                    width: 68, height: 68, borderRadius: '50%', flexShrink: 0,
                    background: iconBg,
                    border: `1.5px solid ${iconBorder}`,
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transform: isHovered ? 'scale(1.1)' : 'scale(1)',
                    transition: 'transform 380ms cubic-bezier(.34,1.56,.64,1)',
                }}>
                    {icon}
                </div>
            </div>

            {/* Title */}
            <h2 style={{
                fontSize: 'clamp(26px, 2.8vw, 46px)',
                fontWeight: 760,
                fontFamily: 'Syne, sans-serif',
                color: '#fff',
                lineHeight: 1.1,
                margin: 0,
                letterSpacing: '-0.02em',
                animation: d(0.08),
            }}>
                {title}
            </h2>

            {/* Description */}
            <p style={{
                fontSize: 15,
                color: 'rgba(255,255,255,0.58)',
                lineHeight: 1.68,
                margin: 0,
                maxWidth: 360,
                animation: d(0.15),
            }}>
                {desc}
            </p>

            {/* CTA */}
            <div style={{ animation: d(0.22) }}>
                <button style={{
                    alignSelf: 'flex-start',
                    display: 'flex', alignItems: 'center', gap: 9,
                    background: btnColor,
                    border: 'none', borderRadius: 999,
                    padding: '14px 26px',
                    fontWeight: 600, fontSize: 15,
                    color: '#fff', cursor: 'pointer',
                    boxShadow: isHovered
                        ? `0 12px 32px ${btnGlow}`
                        : `0 4px 16px ${btnGlow.replace('0.55','0.28')}`,
                    transform: isHovered ? 'translateY(-3px)' : 'translateY(0)',
                    transition: 'all 300ms ease',
                }}>
                    Continuar
                    <ArrowRightIcon animated={isHovered} />
                </button>
                <p style={{ margin: '10px 0 0', fontSize: 12, color: 'rgba(255,255,255,0.70)', lineHeight: 1.5 }}>
                    Puedes actualizar tu perfil más adelante.
                </p>
            </div>

            {/* Category tags */}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 2, animation: d(0.30) }}>
                {tags.map(t => (
                    <div key={t.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                        <div style={{
                            width: 30, height: 30, borderRadius: 8,
                            background: 'rgba(255,255,255,0.11)',
                            border: '1px solid rgba(255,255,255,0.18)',
                            backdropFilter: 'blur(4px)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'rgba(255,255,255,0.72)',
                        }}>
                            {t.icon}
                        </div>
                        <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                            {t.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════
   LOGIN SCREEN — split: imagen izquierda + panel derecho
═══════════════════════════════════════════════════════════════ */
function LoginScreen({ isClient, form, onSubmit, onBack, onRegister, canResetPassword, status, showPwd, togglePwd }) {
    const color    = isClient ? '#2563EB' : '#14B8A6';
    const glow     = isClient ? 'rgba(37,99,235,0.35)' : 'rgba(20,184,166,0.35)';
    const imgUrl   = isClient ? LOGIN_IMAGES.client : LOGIN_IMAGES.consultant;
    const imgOvl   = isClient
        ? 'linear-gradient(115deg, rgba(6,18,52,0.80) 0%, rgba(10,28,80,0.55) 100%)'
        : 'linear-gradient(115deg, rgba(0,40,34,0.80) 0%, rgba(0,55,48,0.55) 100%)';
    const tagline  = isClient
        ? { title: 'Tu asesoría personalizada\ncomienza aquí', sub: 'Encuentra profesionales y servicios de consultoría adaptados a tus necesidades.' }
        : { title: 'Conecta con clientes y\nhaz crecer tu práctica', sub: 'Gestiona tu agenda, perfil y servicios de consultoría en un solo lugar.' };
    const [isDesktopLocal, setIsDesktopLocal] = useState(window.innerWidth >= 768);
    const [shakeKey, setShakeKey] = useState(0);

    useEffect(() => {
        const h = () => setIsDesktopLocal(window.innerWidth >= 768);
        window.addEventListener('resize', h);
        return () => window.removeEventListener('resize', h);
    }, []);

    // Dispara shake cuando aparece un error de credenciales
    useEffect(() => {
        if (form.errors.email || form.errors.password) setShakeKey(k => k + 1);
    }, [form.errors.email, form.errors.password]);

    if (!isDesktopLocal) {
        /* ── MOBILE: hero imagen + tarjeta form solapada ── */
        return (
            <div className="al-mobile-panel" style={{ position: 'absolute', inset: 0, background: '#0f1829', overflow: 'hidden' }}>

                {/* Hero imagen superior — fijo en el top */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 230 }}>
                    <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${imgUrl})`, backgroundSize: 'cover', backgroundPosition: 'center top', animation: 'al-fade-up .6s cubic-bezier(.16,1,.3,1) both' }} />
                    <div style={{ position: 'absolute', inset: 0, background: imgOvl }} />
                    {/* Gradiente inferior para fusión suave con tarjeta */}
                    <div className="al-fuse-grad" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 90, background: 'linear-gradient(to bottom, transparent, #0f1829)' }} />

                    {/* Logo + volver sobre la imagen */}
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', zIndex: 10 }}>
                        <LogoMark />
                        <button onClick={onBack} style={{
                            display: 'flex', alignItems: 'center', gap: 5,
                            fontSize: 12, color: 'rgba(255,255,255,0.65)',
                            background: 'rgba(0,0,0,0.28)', backdropFilter: 'blur(8px)',
                            border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20,
                            padding: '6px 12px', cursor: 'pointer',
                            animation: 'al-fade-up .4s .12s cubic-bezier(.16,1,.3,1) both',
                        }}>
                            ← Volver
                        </button>
                    </div>
                </div>

                {/* Tarjeta form — solapa el hero, llena hasta abajo */}
                <div className="al-mobile-panel" style={{
                    position: 'absolute', top: 202, left: 0, right: 0, bottom: 0,
                    background: '#0f1829',
                    borderRadius: '24px 24px 0 0',
                    overflowY: 'auto',
                    padding: '28px 24px 40px',
                    display: 'flex', flexDirection: 'column',
                    animation: 'al-fade-up .5s .1s cubic-bezier(.16,1,.3,1) both',
                }}>
                    {/* Pill decorativa */}
                    <div style={{ width: 36, height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.12)', margin: '0 auto 24px' }} />

                    {/* Icon + título */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22, animation: 'al-fade-up .4s .22s cubic-bezier(.16,1,.3,1) both' }}>
                        <div style={{ width: 52, height: 52, borderRadius: '50%', flexShrink: 0, border: `2px solid ${color}50`, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {isClient ? <UserIcon size={24} color={color} /> : <BriefcaseIcon size={24} color={color} />}
                        </div>
                        <div>
                            <h1 className="al-h1" style={{ fontSize: 20, fontWeight: 700, color: '#fff', margin: '0 0 3px' }}>
                                Iniciar sesión
                            </h1>
                            <p className="al-sub" style={{ fontSize: 12, color: 'rgba(255,255,255,0.38)', margin: 0 }}>
                                Cuenta de <span style={{ color }}>{isClient ? 'cliente' : 'consultor'}</span>
                            </p>
                        </div>
                    </div>

                    {status && (
                        <div style={{ marginBottom: 14, borderRadius: 10, padding: '8px 12px', fontSize: 13, color: '#4ade80', background: 'rgba(34,197,94,0.10)', border: '1px solid rgba(34,197,94,0.20)' }}>
                            {status}
                        </div>
                    )}

                    {form.errors.email && (
                        <div key={shakeKey} style={{ marginBottom: 12, borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#f87171', background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.30)', display: 'flex', alignItems: 'center', gap: 8, animation: 'shake .4s cubic-bezier(.36,.07,.19,.97) both' }}>
                            <span style={{ fontSize: 16 }}>⚠</span> {form.errors.email}
                        </div>
                    )}

                    <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12, animation: 'al-fade-up .45s .3s cubic-bezier(.16,1,.3,1) both' }}>
                        <Field id="login-doc" type="email" autoComplete="email" label="Correo electrónico" placeholder="ejemplo@correo.com"
                            value={form.data.email} onChange={v => form.setData('email', v)}
                            error={form.errors.email} accent={color} icon={<UserIcon size={15} />} />
                        <Field id="login-password" type={showPwd ? 'text' : 'password'} label="Contraseña"
                            value={form.data.password} onChange={v => form.setData('password', v)}
                            error={form.errors.password} accent={color} icon={<LockIcon />}
                            right={<EyeToggle show={showPwd} onToggle={togglePwd} />} />

                        <button type="submit" disabled={form.processing} style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                            borderRadius: 12, padding: '14px 20px', marginTop: 4,
                            fontSize: 15, fontWeight: 600, color: '#fff',
                            background: color, border: 'none', cursor: 'pointer',
                            boxShadow: `0 4px 20px ${glow}`,
                            opacity: form.processing ? 0.65 : 1,
                        }}>
                            {form.processing ? <><ButtonDots /><span className="sr-only">Ingresando</span></> : <><span>Ingresar</span><ArrowRightIcon /></>}
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <label className="al-label" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'rgba(255,255,255,0.42)', cursor: 'pointer' }}>
                                <input type="checkbox" checked={form.data.remember}
                                    onChange={e => form.setData('remember', e.target.checked)}
                                    style={{ accentColor: color }} />
                                Recordarme
                            </label>
                            {canResetPassword && (
                                <a href={route('password.request')} style={{ fontSize: 12, color: color + 'BB', textDecoration: 'none' }}>
                                    ¿Olvidaste tu contraseña?
                                </a>
                            )}
                        </div>

                        <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '4px 0' }} />

                        {isClient ? (
                            <button type="button" className="al-sec-btn" onClick={onRegister} style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                            borderRadius: 12, padding: '12px 20px', fontSize: 13,
                            color: 'rgba(255,255,255,0.65)', background: 'transparent',
                            border: '1px solid rgba(255,255,255,0.10)', cursor: 'pointer',
                        }}>
                            <PlusUserIcon />
                            ¿No tienes cuenta?{' '}
                            <span style={{ color, fontWeight: 600 }}>Créala aquí</span>
                        </button>
                        ) : (
                            <p style={{ fontSize: 12.5, lineHeight: 1.5, textAlign: 'center', color: 'rgba(255,255,255,0.55)', margin: 0 }}>
                                ¿Aún no tienes acceso? El administrador de tu consultora crea tu cuenta desde su panel.
                            </p>
                        )}
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'row' }}>

            {/* ── IZQUIERDA: imagen + logo + tagline ── */}
            <div style={{ flex: 1.4, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '28px 48px 56px', animation: 'al-from-left .65s cubic-bezier(.16,1,.3,1) both' }}>
                {/* BG imagen */}
                <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${imgUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundColor: '#0a1628' }} />
                {/* Overlay */}
                <div style={{ position: 'absolute', inset: 0, background: imgOvl }} />

                {/* Logo arriba */}
                <div style={{ position: 'relative', zIndex: 10 }}>
                    <LogoMark />
                </div>

                {/* Tagline bottom */}
                <div style={{ position: 'relative', zIndex: 10, animation: 'al-fade-up .5s .28s cubic-bezier(.16,1,.3,1) both' }}>
                    <h2 style={{ fontSize: 'clamp(26px, 2.6vw, 42px)', fontWeight: 760, fontFamily: 'Syne, sans-serif', color: '#fff', lineHeight: 1.12, margin: '0 0 14px', maxWidth: 420, whiteSpace: 'pre-line' }}>
                        {tagline.title}
                    </h2>
                    <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.55)', lineHeight: 1.68, margin: 0, maxWidth: 380 }}>
                        {tagline.sub}
                    </p>
                </div>
            </div>

            {/* ── DERECHA: panel oscuro con formulario ── */}
            <div className="al-form-panel" style={{
                width: 420,
                flexShrink: 0,
                background: '#0C1220',
                display: 'flex', flexDirection: 'column', justifyContent: 'center',
                padding: '52px 44px 44px',
                overflowY: 'auto', position: 'relative',
                animation: 'al-from-right .6s .06s cubic-bezier(.16,1,.3,1) both',
            }}>
                {/* Volver */}
                <button className="al-back-btn" onClick={onBack} style={{
                    position: 'absolute', top: 24, left: 44,
                    display: 'flex', alignItems: 'center', gap: 6,
                    fontSize: 13, color: 'rgba(255,255,255,0.40)',
                    background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                    transition: 'color 200ms',
                    animation: 'al-fade-up .4s .16s cubic-bezier(.16,1,.3,1) both',
                }}>
                    ← Elegir otra cuenta
                </button>

                {/* Icon */}
                <div style={{ width: 68, height: 68, borderRadius: '50%', margin: '0 auto 22px', border: `2px solid ${color}50`, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'al-fade-up .4s .22s cubic-bezier(.16,1,.3,1) both' }}>
                    {isClient ? <UserIcon size={32} color={color} /> : <BriefcaseIcon size={32} color={color} />}
                </div>

                <h1 className="al-h1" style={{ fontSize: 24, fontWeight: 700, color: '#fff', textAlign: 'center', margin: '0 0 6px', animation: 'al-fade-up .4s .28s cubic-bezier(.16,1,.3,1) both' }}>
                    Iniciar sesión
                </h1>
                <p className="al-sub" style={{ fontSize: 13, color: 'rgba(255,255,255,0.38)', textAlign: 'center', margin: '0 0 28px', animation: 'al-fade-up .4s .32s cubic-bezier(.16,1,.3,1) both' }}>
                    Accede a tu cuenta de <span style={{ color }}>{isClient ? 'cliente' : 'consultor'}</span>
                </p>

                {status && (
                    <div style={{ marginBottom: 16, borderRadius: 10, padding: '8px 12px', fontSize: 13, color: '#4ade80', background: 'rgba(34,197,94,0.10)', border: '1px solid rgba(34,197,94,0.20)' }}>
                        {status}
                    </div>
                )}

                {form.errors.email && (
                    <div key={shakeKey} style={{ marginBottom: 14, borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#f87171', background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.30)', display: 'flex', alignItems: 'center', gap: 8, animation: 'shake .4s cubic-bezier(.36,.07,.19,.97) both' }}>
                        <span style={{ fontSize: 16 }}>⚠</span> {form.errors.email}
                    </div>
                )}

                <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, animation: 'al-fade-up .45s .38s cubic-bezier(.16,1,.3,1) both' }}>
                    <Field id="login-doc" type="email" autoComplete="email" label="Correo electrónico" placeholder="ejemplo@correo.com"
                        value={form.data.email} onChange={v => form.setData('email', v)}
                        error={form.errors.email} accent={color} icon={<UserIcon size={15} />} />
                    <Field id="login-password" type={showPwd ? 'text' : 'password'} label="Contraseña"
                        value={form.data.password} onChange={v => form.setData('password', v)}
                        error={form.errors.password} accent={color} icon={<LockIcon />}
                        right={<EyeToggle show={showPwd} onToggle={togglePwd} />} />

                    <button type="submit" disabled={form.processing} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        borderRadius: 12, padding: '14px 20px', marginTop: 2,
                        fontSize: 15, fontWeight: 600, color: '#fff',
                        background: color, border: 'none', cursor: 'pointer',
                        boxShadow: `0 4px 20px ${glow}`,
                        opacity: form.processing ? 0.65 : 1,
                    }}>
                        {form.processing ? <><ButtonDots /><span className="sr-only">Ingresando</span></> : <><span>Ingresar</span><ArrowRightIcon /></>}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <label className="al-label" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'rgba(255,255,255,0.42)', cursor: 'pointer' }}>
                            <input type="checkbox" checked={form.data.remember}
                                onChange={e => form.setData('remember', e.target.checked)}
                                style={{ accentColor: color }} />
                            Recordarme
                        </label>
                        {canResetPassword && (
                            <a href={route('password.request')} style={{ fontSize: 12, color: color + 'BB', textDecoration: 'none' }}>
                                ¿Olvidaste tu contraseña?
                            </a>
                        )}
                    </div>

                    <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '4px 0' }} />

                    {isClient ? (
                        <button type="button" className="al-sec-btn" onClick={onRegister} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                        borderRadius: 12, padding: '12px 20px', fontSize: 13,
                        color: 'rgba(255,255,255,0.65)', background: 'transparent',
                        border: '1px solid rgba(255,255,255,0.10)', cursor: 'pointer',
                    }}>
                        <PlusUserIcon />
                        ¿No tienes cuenta?{' '}
                        <span style={{ color, fontWeight: 600 }}>Créala aquí</span>
                    </button>
                    ) : (
                        <p style={{ fontSize: 12.5, lineHeight: 1.5, textAlign: 'center', color: 'rgba(255,255,255,0.55)', margin: 0 }}>
                            ¿Aún no tienes acceso? El administrador de tu consultora crea tu cuenta desde su panel.
                        </p>
                    )}
                </form>
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════
   REGISTER SCREEN — stepper centrado
═══════════════════════════════════════════════════════════════ */
function RegisterScreen({ isPro, form, onSubmit, onBack, showPwd, togglePwd }) {
    const color      = isPro ? '#14B8A6' : '#2563EB';
    const glow       = isPro ? 'rgba(20,184,166,0.35)' : 'rgba(37,99,235,0.35)';
    const imgUrl     = isPro ? LOGIN_IMAGES.consultant : LOGIN_IMAGES.client;
    const totalSteps = isPro ? 3 : 2;
    const stepLabels = isPro
        ? ['Tus datos', 'Especialidad', 'Contraseña']
        : ['Tus datos', 'Contraseña'];

    const [step, setStep]       = useState(1);
    const [maxStep, setMaxStep] = useState(1);
    const [animKey, setAnimKey] = useState(0);

    useEffect(() => {
        if (form.errors.nombre || form.errors.email) {
            setStep(1);
            setAnimKey(k => k + 1);
        }
    }, [form.errors]);

    const advance = () => {
        setStep(s => { const n = s + 1; setMaxStep(m => Math.max(m, n)); return n; });
        setAnimKey(k => k + 1);
    };
    const retreat = () => {
        if (step === 1) { onBack(); return; }
        setStep(s => s - 1); setAnimKey(k => k + 1);
    };

    const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

    // Validación antes de avanzar al siguiente paso
    const canAdvance = () => {
        if (step === 1) return form.data.nombre.trim() && isValidEmail(form.data.email);
        if (isPro && step === 2) return !!form.data.especialidad?.trim();
        return true;
    };

    return (
        <div className="al-reg-panel" style={{ position: 'absolute', inset: 0, background: '#07101E', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflowY: 'auto' }}>

            {/* Imagen de fondo difuminada */}
            <div style={{ position: 'fixed', inset: 0, backgroundImage: `url(${imgUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.07, pointerEvents: 'none' }} />

            {/* Botón volver */}
            <button className="al-back-btn" onClick={retreat} style={{
                position: 'fixed', top: 24, left: 32,
                display: 'flex', alignItems: 'center', gap: 6,
                fontSize: 13, color: 'rgba(255,255,255,0.38)',
                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                zIndex: 20, transition: 'color 200ms',
            }}>
                ← {step === 1 ? 'Volver al login' : 'Paso anterior'}
            </button>

            {/* Contenido */}
            <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 480, padding: '20px 24px 40px' }}>

                {/* Encabezado */}
                <div style={{ textAlign: 'center', marginBottom: 32, animation: 'al-fade-up .5s .06s cubic-bezier(.16,1,.3,1) both' }}>
                    <div style={{ width: 60, height: 60, borderRadius: '50%', margin: '0 auto 16px', border: `2px solid ${color}50`, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {isPro ? <BriefcaseIcon size={28} color={color} /> : <UserIcon size={28} color={color} />}
                    </div>
                    <h1 className="al-h1" style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: '0 0 4px' }}>
                        {isPro ? 'Registro de consultor' : 'Registro de cliente'}
                    </h1>
                    <p className="al-sub" style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', margin: 0 }}>
                        Crea tu cuenta <span style={{ color }}>{isPro ? 'profesional' : 'de cliente'}</span>
                    </p>
                </div>

                {/* Stepper indicator */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 0, marginBottom: 36 }}>
                    {stepLabels.map((label, i) => {
                        const sn = i + 1;
                        const done    = sn < maxStep;           // completado antes
                        const current = sn === step;
                        const visited = sn <= maxStep && sn !== step; // visitado pero no actual
                        return (
                            <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7 }}>
                                    <div style={{
                                        width: 34, height: 34, borderRadius: '50%',
                                        background: done ? color : current ? `${color}22` : 'rgba(255,255,255,0.05)',
                                        border: `2px solid ${sn <= maxStep ? color : 'rgba(255,255,255,0.12)'}`,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: 13, fontWeight: 700,
                                        color: done ? '#fff' : current ? color : visited ? color : 'rgba(255,255,255,0.25)',
                                        transition: 'all 400ms',
                                    }}>
                                        {done ? '✓' : sn}
                                    </div>
                                    <span style={{ fontSize: 11, color: sn <= maxStep ? color : 'rgba(255,255,255,0.25)', transition: 'color 400ms', whiteSpace: 'nowrap' }}>
                                        {label}
                                    </span>
                                </div>
                                {i < totalSteps - 1 && (
                                    <div style={{ width: 56, height: 2, margin: '0 4px 20px', background: sn < maxStep ? color : 'rgba(255,255,255,0.08)', transition: 'background 400ms', flexShrink: 0 }} />
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Tarjeta de paso */}
                <div className="al-step-card" key={animKey} style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 20, padding: '28px 32px 24px',
                    animation: 'authFadeSlide .35s cubic-bezier(.16,1,.3,1) both',
                }}>
                    {/* PASO 1: Datos personales */}
                    {step === 1 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div style={{ marginBottom: 4 }}>
                                <h2 style={{ fontSize: 17, fontWeight: 700, color: '#fff', margin: '0 0 3px' }}>Datos personales</h2>
                                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', margin: 0 }}>Cuéntanos quién eres</p>
                            </div>
                            <Field id="nombre" label="Nombre completo"
                                value={form.data.nombre} onChange={v => form.setData('nombre', v)}
                                error={form.errors.nombre} accent={color} icon={<UserIcon size={15} />} />
                            <Field id="reg-email" type="email" label="Correo electrónico"
                                value={form.data.email} onChange={v => form.setData('email', v)}
                                error={form.errors.email} accent={color} icon={<MailIcon />} />
                            <Field id="telefono" type="tel" label="Teléfono (opcional)"
                                value={form.data.telefono} onChange={v => form.setData('telefono', v)}
                                error={form.errors.telefono} accent={color} icon={<PhoneIcon />} />
                            <button type="button" onClick={advance} disabled={!canAdvance()} style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                borderRadius: 12, padding: '13px 20px', marginTop: 4,
                                fontSize: 14, fontWeight: 600, color: '#fff',
                                background: canAdvance() ? color : 'rgba(255,255,255,0.08)',
                                border: 'none', cursor: canAdvance() ? 'pointer' : 'not-allowed',
                                boxShadow: canAdvance() ? `0 4px 18px ${glow}` : 'none',
                                transition: 'all 250ms',
                            }}>
                                Siguiente <ArrowRightIcon />
                            </button>
                        </div>
                    )}

                    {/* PASO 2 (solo consultor): Especialidad */}
                    {isPro && step === 2 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div style={{ marginBottom: 4 }}>
                                <h2 style={{ fontSize: 17, fontWeight: 700, color: '#fff', margin: '0 0 3px' }}>Tu especialidad</h2>
                                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', margin: 0 }}>¿En qué área ofreces consultoría?</p>
                            </div>
                            <Field id="especialidad" label="Área de especialidad"
                                value={form.data.especialidad} onChange={v => form.setData('especialidad', v)}
                                error={form.errors.especialidad} accent={color} />
                            <button type="button" onClick={advance} disabled={!canAdvance()} style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                borderRadius: 12, padding: '13px 20px', marginTop: 4,
                                fontSize: 14, fontWeight: 600, color: '#fff',
                                background: canAdvance() ? color : 'rgba(255,255,255,0.08)',
                                border: 'none', cursor: canAdvance() ? 'pointer' : 'not-allowed',
                                boxShadow: canAdvance() ? `0 4px 18px ${glow}` : 'none',
                                transition: 'all 250ms',
                            }}>
                                Siguiente <ArrowRightIcon />
                            </button>
                        </div>
                    )}

                    {/* ÚLTIMO PASO: Contraseña */}
                    {step === totalSteps && (
                        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div style={{ marginBottom: 4 }}>
                                <h2 style={{ fontSize: 17, fontWeight: 700, color: '#fff', margin: '0 0 3px' }}>Crea tu contraseña</h2>
                                <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', margin: 0 }}>Elige una contraseña segura</p>
                            </div>
                            <Field id="reg-password" type={showPwd ? 'text' : 'password'} label="Contraseña"
                                value={form.data.password} onChange={v => form.setData('password', v)}
                                error={form.errors.password} accent={color} icon={<LockIcon />}
                                right={<EyeToggle show={showPwd} onToggle={togglePwd} />} />
                            <PasswordStrength value={form.data.password} />
                            <Field id="reg-confirm" type={showPwd ? 'text' : 'password'} label="Confirmar contraseña"
                                value={form.data.password_confirmation}
                                onChange={v => form.setData('password_confirmation', v)}
                                error={form.errors.password_confirmation} accent={color} icon={<LockIcon />} />
                            <button type="submit" disabled={form.processing} style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                borderRadius: 12, padding: '14px 20px', marginTop: 4,
                                fontSize: 15, fontWeight: 600, color: '#fff',
                                background: color, border: 'none', cursor: 'pointer',
                                boxShadow: `0 4px 20px ${glow}`,
                                opacity: form.processing ? 0.65 : 1,
                            }}>
                                {form.processing ? 'Creando cuenta...' : <><span>Crear cuenta</span><ArrowRightIcon /></>}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════
   PASSWORD STRENGTH INDICATOR
═══════════════════════════════════════════════════════════════ */
export function PasswordStrength({ value = '' }) {
    if (!value) return null;
    const checks = [
        value.length >= 8,
        /[A-Z]/.test(value),
        /[0-9]/.test(value),
        /[^A-Za-z0-9]/.test(value),
    ];
    const score = checks.filter(Boolean).length;
    const levels = [
        { label: 'Muy débil', color: '#ef4444' },
        { label: 'Débil',     color: '#f97316' },
        { label: 'Regular',   color: '#eab308' },
        { label: 'Fuerte',    color: '#22c55e' },
        { label: 'Muy fuerte',color: '#10b981' },
    ];
    const { label, color } = levels[score] ?? levels[0];
    return (
        <div style={{ marginTop: -6 }}>
            <div style={{ display: 'flex', gap: 4, marginBottom: 5 }}>
                {[1,2,3,4].map(n => (
                    <div key={n} style={{ flex: 1, height: 3, borderRadius: 99, background: n <= score ? color : 'rgba(255,255,255,0.10)', transition: 'background 300ms' }} />
                ))}
            </div>
            <span style={{ fontSize: 11, color, transition: 'color 300ms' }}>{label}</span>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════
   SHARED MICRO-COMPONENTS
═══════════════════════════════════════════════════════════════ */
function BackBtn({ onClick }) {
    return (
        <button onClick={onClick} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            fontSize: 13, color: 'rgba(255,255,255,0.40)',
            background: 'none', border: 'none', cursor: 'pointer',
            marginBottom: 18, padding: 0,
            transition: 'color 200ms',
        }}
            onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.80)'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.40)'}
        >
            ← Volver
        </button>
    );
}

function FDivider() {
    return (
        <div className="al-fdivider" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.20)' }}>o</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.08)' }} />
        </div>
    );
}

export function Field({ id, type = 'text', label, value, onChange, error, accent, icon, right }) {
    const [focused, setFocused] = useState(false);
    return (
        <div className="al-field">
            <label htmlFor={id} className="al-field-label" style={{ display: 'block', fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.45)', marginBottom: 6 }}>
                {label}
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                {icon && (
                    <span className="al-field-icon" style={{ position: 'absolute', left: 12, color: 'rgba(255,255,255,0.30)', pointerEvents: 'none', display: 'flex' }}>
                        {icon}
                    </span>
                )}
                <input
                    id={id} type={type} value={value}
                    onChange={e => onChange(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    className="al-field-input"
                    style={{
                        width: '100%', boxSizing: 'border-box',
                        borderRadius: 11, padding: '10px 12px',
                        paddingLeft: icon ? 38 : 12,
                        paddingRight: right ? 38 : 12,
                        fontSize: 13, color: '#fff',
                        background: 'rgba(255,255,255,0.05)',
                        border: focused
                            ? `1px solid ${accent}`
                            : error
                            ? '1px solid rgba(239,68,68,0.60)'
                            : '1px solid rgba(255,255,255,0.12)',
                        outline: 'none',
                        boxShadow: focused ? `0 0 0 3px ${accent}22` : 'none',
                        transition: 'border-color 200ms, box-shadow 200ms',
                    }}
                />
                {right && <span style={{ position: 'absolute', right: 12, display: 'flex' }}>{right}</span>}
            </div>
            {error && <p style={{ margin: '4px 0 0', fontSize: 11, color: '#f87171' }}>{error}</p>}
        </div>
    );
}

export function EyeToggle({ show, onToggle }) {
    return (
        <button type="button" onClick={onToggle}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'rgba(255,255,255,0.35)', display: 'flex' }}
            aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
            {show ? <EyeOffIcon /> : <EyeIcon />}
        </button>
    );
}

/* ═══════════════════════════════════════════════════════════════
   LOGO MARK — imagen si existe, ícono+texto como fallback
═══════════════════════════════════════════════════════════════ */
function LogoMark() {
    const [imgFailed, setImgFailed] = useState(false);
    const linkStyle = { display: 'inline-flex', textDecoration: 'none', cursor: 'pointer' };

    const inner = (LOGO_IMAGE && !imgFailed)
        ? (
            <img
                src={LOGO_IMAGE}
                alt="Portal de Consultorías"
                onError={() => setImgFailed(true)}
                style={{ height: 52, maxWidth: 260, objectFit: 'contain', display: 'block' }}
            />
        )
        : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                    width: 34, height: 34, borderRadius: 9, flexShrink: 0,
                    background: 'linear-gradient(135deg,#2563EB,#0D9488)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                    <HexIcon />
                </div>
                <span style={{
                    fontFamily: 'Syne, sans-serif', fontWeight: 700,
                    color: '#fff', fontSize: 15, letterSpacing: '-0.02em',
                }}>
                    Portal de Consultorías
                </span>
            </div>
        );

    return (
        <Link href="/" style={linkStyle}>
            {inner}
        </Link>
    );
}

/* ═══════════════════════════════════════════════════════════════
   ICONS — outline, stroke 1.8–2, consistentes
═══════════════════════════════════════════════════════════════ */
function HexIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M7 1L12.5 4.25V10.75L7 14L1.5 10.75V4.25L7 1Z" fill="white" fillOpacity=".92" />
        </svg>
    );
}
function UserIcon({ size = 20, color = 'white' }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 3.58-7 8-7s8 3 8 7" />
        </svg>
    );
}
function BriefcaseIcon({ size = 20, color = 'white' }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
            <line x1="12" y1="12" x2="12" y2="12.01" strokeWidth="2.5" />
        </svg>
    );
}
export function ArrowRightIcon({ animated = false }) {
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
            style={{ transform: animated ? 'translateX(3px)' : 'translateX(0)', transition: 'transform 250ms ease' }}>
            <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
    );
}
export function MailIcon({ size = 15 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="4" width="20" height="16" rx="2" /><path d="M2 8l10 6 10-6" />
        </svg>
    );
}
export function LockIcon({ size = 15 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" />
        </svg>
    );
}
function PhoneIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 16.92v3a2 2 0 01-2.18 2A19.8 19.8 0 013.07 10.8a19.8 19.8 0 01-3-8.63A2 2 0 012.07 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.09a16 16 0 006 6l.91-.91a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
        </svg>
    );
}
function EyeIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M1 12S5 4 12 4s11 8 11 8-4 8-11 8S1 12 1 12z" /><circle cx="12" cy="12" r="3" />
        </svg>
    );
}
function EyeOffIcon() {
    return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22" />
        </svg>
    );
}
function PlusUserIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
            <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
        </svg>
    );
}
/* Category icons — 13×13 */
function FinanceIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
        </svg>
    );
}
function BusinessIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
        </svg>
    );
}
function HealthIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
    );
}
function EducationIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
    );
}
function MoreIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
        </svg>
    );
}
function ProfileIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.58-7 8-7s8 3 8 7" />
        </svg>
    );
}
function ClientsIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
        </svg>
    );
}
function CalendarIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
    );
}
function GrowthIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
        </svg>
    );
}
