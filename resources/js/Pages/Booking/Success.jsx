import { Head, Link } from '@inertiajs/react';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';

const MODALITY = { virtual: 'Virtual (videollamada)', presencial: 'Presencial' };
const parseYmd = (s) => { const [y, m, d] = String(s).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const longDate = (s) => { const t = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(parseYmd(s)); return t.charAt(0).toUpperCase() + t.slice(1); };
const to12h = (t) => { const [h, m] = String(t).split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`; };

const CSS = `
.ps-check { animation:ps-pop .5s cubic-bezier(.34,1.56,.64,1) both; }
.ps-check polyline { stroke-dasharray:24; stroke-dashoffset:24; animation:ps-draw .45s ease-out .35s forwards; }
@keyframes ps-draw { to { stroke-dashoffset:0; } }
.ps-card { animation:ps-in .45s cubic-bezier(.22,1,.36,1) .08s both; }
@keyframes ps-pop { from { transform:scale(.4); opacity:0; } to { transform:none; opacity:1; } }
@keyframes ps-in { from { transform:translateY(8px); opacity:0; } to { transform:none; opacity:1; } }
.ps-btn:focus-visible { outline:2px solid var(--ps-accent); outline-offset:2px; }
@media (prefers-reduced-motion: reduce) { .ps-check, .ps-card { animation:none; } .ps-check polyline { animation:none; stroke-dashoffset:0; } }
`;

// Confeti una sola vez por reserva (no se repite al recargar) y nunca con movimiento reducido
function useCelebration(code, accent) {
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const key = `fn-celebrated-${code}`;
        try {
            if (sessionStorage.getItem(key)) return;
            sessionStorage.setItem(key, '1');
        } catch { /* almacenamiento bloqueado: se celebra igual */ }

        const colors = [accent, '#2DD4BF', '#FBBF24', '#FFFFFF'];
        const timer = setTimeout(() => {
            confetti({ particleCount: 70, spread: 70, startVelocity: 38, origin: { x: 0.5, y: 0.32 }, colors, disableForReducedMotion: true });
            setTimeout(() => {
                confetti({ particleCount: 35, angle: 60, spread: 55, origin: { x: 0, y: 0.6 }, colors, disableForReducedMotion: true });
                confetti({ particleCount: 35, angle: 120, spread: 55, origin: { x: 1, y: 0.6 }, colors, disableForReducedMotion: true });
            }, 220);
        }, 450);
        return () => { clearTimeout(timer); confetti.reset(); };
    }, [code, accent]);
}

export default function Success({ organization, appointment }) {
    const accent = organization.color_primario || '#2563EB';
    useCelebration(appointment.codigo_reserva, accent);
    const rows = [
        ['Servicio', appointment.service?.nombre],
        ['Consultor', appointment.professional?.nombre],
        ['Fecha', longDate(appointment.fecha)],
        ['Hora', `${to12h(appointment.hora_inicio)} – ${to12h(appointment.hora_fin)}`],
        ['Modalidad', MODALITY[appointment.modalidad] ?? appointment.modalidad],
        ...(appointment.ubicacion_o_enlace ? [[appointment.modalidad === 'presencial' ? 'Lugar' : 'Enlace', appointment.ubicacion_o_enlace]] : []),
    ];

    return (
        <div className="flex min-h-[100dvh] items-center justify-center px-4 py-10 font-sans" style={{ background: '#f4f6fa', color: '#0e1a2b', '--ps-accent': accent }}>
            <Head title={`Cita confirmada · ${organization.nombre}`} />
            <style dangerouslySetInnerHTML={{ __html: CSS }} />

            <main className="w-full max-w-lg">
                <div className="ps-card rounded-2xl border bg-white p-6 sm:p-8" style={{ borderColor: '#e3e8f0' }}>
                    <div className="ps-check mx-auto flex h-14 w-14 items-center justify-center rounded-full" style={{ background: '#e7f7ef', color: '#047857' }} aria-hidden="true">
                        <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>
                    </div>

                    <h1 className="mt-5 text-center text-2xl font-semibold tracking-tight" style={{ textWrap: 'balance' }}>Tu cita está confirmada</h1>
                    <p className="mx-auto mt-2 max-w-sm text-center text-sm" style={{ color: '#526179' }}>
                        Enviamos los detalles a <strong style={{ color: '#0e1a2b' }}>{appointment.client?.email}</strong>. Te recordaremos la cita el día anterior.
                    </p>

                    <div className="mt-6 rounded-xl px-4 py-3 text-center" style={{ background: `color-mix(in srgb, ${accent} 8%, #fff)` }}>
                        <p className="text-xs font-medium" style={{ color: '#526179' }}>Código de reserva</p>
                        <p className="mt-0.5 font-mono text-xl font-bold tracking-wider" style={{ color: accent }}>{appointment.codigo_reserva}</p>
                    </div>

                    <dl className="mt-6 space-y-3 text-sm">
                        {rows.map(([label, value]) => (
                            <div key={label} className="flex items-baseline justify-between gap-4">
                                <dt style={{ color: '#526179' }}>{label}</dt>
                                <dd className="break-all text-right font-medium">{value}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className="mt-7 flex flex-col gap-2 sm:flex-row">
                        <a href={route('booking.show', organization.slug)} className="ps-btn inline-flex h-11 w-full items-center sm:flex-1 justify-center rounded-xl text-sm font-semibold text-white transition hover:brightness-110" style={{ background: accent }}>
                            Reservar otra cita
                        </a>
                        <Link href={route('login')} className="ps-btn inline-flex h-11 w-full items-center sm:flex-1 justify-center rounded-xl border text-sm font-semibold transition hover:bg-slate-50" style={{ borderColor: '#e3e8f0' }}>
                            Ver mis citas
                        </Link>
                    </div>
                </div>
                <p className="mt-6 text-center text-xs" style={{ color: '#7d8ca3' }}>{organization.nombre} · Reservas con Fincconect</p>
            </main>
        </div>
    );
}
