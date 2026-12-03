import { Head, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { AL_THEME_CSS, LOGIN_IMAGES } from '@/Pages/Auth/AuthLanding';

export const ACCENTS = {
    client: { color: '#2563EB', glow: 'rgba(37,99,235,0.35)', image: LOGIN_IMAGES.client },
    pro: { color: '#14B8A6', glow: 'rgba(20,184,166,0.35)', image: LOGIN_IMAGES.consultant },
};

const SHELL_LIGHT_RULES = '.acs-ok { color: #15803d !important; background: rgba(22,163,74,0.08) !important; border-color: rgba(22,163,74,0.25) !important; } .acs-err { color: #b91c1c !important; background: rgba(220,38,38,0.06) !important; border-color: rgba(220,38,38,0.25) !important; }';
const SHELL_CSS = `
@media (prefers-color-scheme: light) { html:not([data-theme="dark"]) { ${SHELL_LIGHT_RULES} } }
html[data-theme="light"] { ${SHELL_LIGHT_RULES} }
`;

/** Marco de las pantallas de cuenta con el estilo del registro: fondo, encabezado y tarjeta. */
export default function AuthCardShell({ title, pageTitle, subtitle, icon, accent = ACCENTS.client, back, aboveCard, children }) {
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

    const { color } = accent;

    return (
        <>
            <Head title={pageTitle ?? title} />
            <style dangerouslySetInnerHTML={{ __html: AL_THEME_CSS + SHELL_CSS }} />

            <button
                className="al-theme-btn"
                onClick={() => setTheme(t => (t === 'light' ? 'dark' : 'light'))}
                aria-label={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
                style={{
                    position: 'fixed', top: 18, right: 18, zIndex: 200,
                    width: 36, height: 36, borderRadius: '50%',
                    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: 'rgba(255,255,255,0.65)',
                }}
            >
                {theme === 'light' ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
                ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>
                )}
            </button>

            <div className="al-reg-panel" style={{ position: 'fixed', inset: 0, background: '#07101E', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflowY: 'auto' }}>
                <div style={{ position: 'fixed', inset: 0, backgroundImage: `url(${accent.image})`, backgroundSize: 'cover', backgroundPosition: 'center', opacity: 0.07, pointerEvents: 'none' }} />

                {back && (
                    <Link href={back.href} className="al-back-btn" style={{
                        position: 'fixed', top: 24, left: 32, zIndex: 20,
                        fontSize: 13, color: 'rgba(255,255,255,0.38)', textDecoration: 'none',
                        transition: 'color 200ms',
                    }}>
                        ← {back.label}
                    </Link>
                )}

                <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: 480, padding: '64px 24px 40px' }}>
                    <div style={{ textAlign: 'center', marginBottom: 32, animation: 'al-fade-up .5s .06s cubic-bezier(.16,1,.3,1) both' }}>
                        <div style={{ width: 60, height: 60, borderRadius: '50%', margin: '0 auto 16px', border: `2px solid ${color}50`, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
                            {icon}
                        </div>
                        <h1 className="al-h1" style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: '0 0 4px' }}>{title}</h1>
                        {subtitle && (
                            <p className="al-sub" style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', margin: 0 }}>{subtitle}</p>
                        )}
                    </div>

                    {aboveCard}

                    <div className="al-step-card" style={{
                        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: 20, padding: '28px 32px 24px',
                        animation: 'authFadeSlide .35s cubic-bezier(.16,1,.3,1) both',
                    }}>
                        {children}
                    </div>
                </div>
            </div>
        </>
    );
}

export function CardHeading({ title, children }) {
    return (
        <div style={{ marginBottom: 4 }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: '#fff', margin: '0 0 6px' }}>{title}</h2>
            {children && <p style={{ fontSize: 13, lineHeight: 1.6, color: 'rgba(255,255,255,0.55)', margin: 0 }}>{children}</p>}
        </div>
    );
}

export function Notice({ tone = 'ok', children }) {
    const ok = tone === 'ok';
    return (
        <div role={ok ? 'status' : 'alert'} className={ok ? 'acs-ok' : 'acs-err'} style={{
            borderRadius: 10, padding: '10px 14px', fontSize: 13, lineHeight: 1.5,
            color: ok ? '#4ade80' : '#f87171',
            background: ok ? 'rgba(34,197,94,0.10)' : 'rgba(239,68,68,0.10)',
            border: `1px solid ${ok ? 'rgba(34,197,94,0.20)' : 'rgba(239,68,68,0.30)'}`,
        }}>
            {children}
        </div>
    );
}

export function PrimaryButton({ accent, enabled = true, children }) {
    return (
        <button type="submit" disabled={!enabled} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            borderRadius: 12, padding: '14px 20px', marginTop: 4,
            fontSize: 15, fontWeight: 600,
            color: enabled ? '#fff' : accent.color,
            background: enabled ? accent.color : `${accent.color}1F`,
            border: 'none', cursor: enabled ? 'pointer' : 'not-allowed',
            boxShadow: enabled ? `0 4px 20px ${accent.glow}` : 'none',
            transition: 'all 250ms',
        }}>
            {children}
        </button>
    );
}

export const secondaryButtonStyle = {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderRadius: 12, padding: '12px 20px', fontSize: 13,
    color: 'rgba(255,255,255,0.65)', background: 'transparent', textDecoration: 'none',
    border: '1px solid rgba(255,255,255,0.10)', cursor: 'pointer',
};
