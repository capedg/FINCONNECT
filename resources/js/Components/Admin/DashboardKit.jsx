/**
 * Kit visual compartido de los paneles (admin, superadmin, profesional y cliente).
 *
 * DASH_CSS define las clases fd-* (paneles, botones, filas, animaciones de entrada) sobre los
 * tokens de color --fa-* de AdminLayout, de modo que todo respeta el modo claro/oscuro.
 * Las páginas lo inyectan con <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />.
 */
import { useEffect, useRef, useState } from 'react';

// Piezas visuales compartidas por los dashboards del panel (admin, superadmin y profesional).
export const DASH_CSS = `
.fd-panel { background:var(--fa-surface); border:1px solid var(--fa-border); border-radius:14px; }
.fd-panel-head { border-bottom:1px solid var(--fa-border); }
.fd-row { transition:background-color .18s ease; }
.fd-row:hover { background:var(--fa-surface-2); }
.fd-rows > * + * { border-top:1px solid var(--fa-border); }
.fd-metrics { gap:1px; background:var(--fa-border); }
.fd-num { font-variant-numeric:tabular-nums; }
.fd-btn { display:inline-flex; align-items:center; gap:8px; height:38px; padding:0 16px; border-radius:10px; font-size:14px; font-weight:500; transition:background-color .18s ease, border-color .18s ease, color .18s ease; }
.fd-btn-primary { background:var(--fa-accent); color:#fff; }
.fd-btn-primary:hover { background:#3b82f6; box-shadow:0 0 0 1px #3b82f6, 0 6px 20px -4px rgba(59,130,246,.65); }
.fd-btn-secondary { background:var(--fa-surface); color:var(--fa-text); border:1px solid var(--fa-border); }
.fd-btn-secondary:hover { border-color:#3b82f6; color:#fff; background:#3b82f6; box-shadow:0 6px 20px -4px rgba(59,130,246,.6); }
.fd-link { color:var(--fa-accent-text); font-size:13px; font-weight:500; text-underline-offset:3px; white-space:nowrap; }
.fd-link:hover { text-decoration:underline; color:#3b82f6; }
.fd-seg { display:inline-flex; padding:3px; gap:2px; border-radius:10px; background:var(--fa-neutral-soft); }
.fd-seg button { height:30px; padding:0 14px; border-radius:8px; font-size:13px; font-weight:500; color:var(--fa-muted); transition:background-color .18s ease, color .18s ease; }
.fd-seg button:hover { color:var(--fa-text); }
.fd-seg button[aria-pressed="true"] { background:var(--fa-surface); color:var(--fa-text); box-shadow:0 1px 2px rgba(0,0,0,.12); }
.recharts-wrapper *:focus { outline:none; }

/* Entrada: los bloques de la página suben y aparecen en orden (encabezado → métricas → paneles) */
@keyframes fd-rise { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }
@keyframes fd-fade { from { opacity:0; transform:translateX(-4px); } to { opacity:1; transform:none; } }
.fd-page > * { animation:fd-rise .55s cubic-bezier(.22,1,.36,1) both; animation-delay:calc(var(--fd-i, 0) * 80ms); }
.fd-page > :nth-child(2) { --fd-i:1; } .fd-page > :nth-child(3) { --fd-i:2; } .fd-page > :nth-child(4) { --fd-i:3; } .fd-page > :nth-child(5) { --fd-i:4; } .fd-page > :nth-child(6) { --fd-i:5; }
.fd-page .grid > .fd-panel { animation:fd-rise .55s cubic-bezier(.22,1,.36,1) both; animation-delay:calc((var(--fd-i, 0) + 1) * 80ms); }
.fd-page .grid > .fd-panel:nth-child(2) { --fd-i:3; } .fd-page .grid > .fd-panel:nth-child(3) { --fd-i:4; }
.fd-page .fd-stack > .fd-panel { animation:fd-rise .55s cubic-bezier(.22,1,.36,1) both; animation-delay:calc((var(--fd-i, 0) + 1 + var(--fd-s, 0)) * 80ms); }
.fd-page .fd-stack > .fd-panel:nth-child(2) { --fd-s:1; } .fd-page .fd-stack > .fd-panel:nth-child(3) { --fd-s:2; }
.fd-page .grid:has(> .fd-stack), .fd-page .grid:has(> .fd-panel), .fd-page > .fd-own-motion { animation:none; }
/* Filas en cascada dentro de cada panel */
.fd-page .fd-rows > *, .fd-page .fd-cascade > * { animation:fd-fade .4s ease-out both; animation-delay:calc(260ms + var(--fd-r, 0) * 45ms); }
.fd-rows > :nth-child(2), .fd-cascade > :nth-child(2) { --fd-r:1; } .fd-rows > :nth-child(3), .fd-cascade > :nth-child(3) { --fd-r:2; }
.fd-rows > :nth-child(4), .fd-cascade > :nth-child(4) { --fd-r:3; } .fd-rows > :nth-child(5), .fd-cascade > :nth-child(5) { --fd-r:4; }
.fd-rows > :nth-child(n+6), .fd-cascade > :nth-child(n+6) { --fd-r:5; }
/* Métricas: cada celda aparece un poco después de la anterior */
.fd-metric { animation:fd-rise .5s cubic-bezier(.22,1,.36,1) both; animation-delay:calc(80ms + var(--fd-m, 0) * 60ms); }
/* Barras de la semana: crecen desde abajo */
.fd-week-bar { transform-origin:bottom; animation:fd-grow .7s cubic-bezier(.22,1,.36,1) .35s both; }
@keyframes fd-grow { from { transform:scaleY(0); } to { transform:scaleY(1); } }
.fd-hbar { transform-origin:left; animation:fd-growx .8s cubic-bezier(.22,1,.36,1) .4s both; }
@keyframes fd-growx { from { transform:scaleX(0); } to { transform:scaleX(1); } }
/* Botón principal de la página: un brillo lo recorre cada pocos segundos para destacarlo */
.fd-cta { position:relative; overflow:hidden; isolation:isolate; }
.fd-cta::after { content:''; position:absolute; inset:0; z-index:-1; pointer-events:none;
  background:linear-gradient(105deg, transparent 35%, rgba(255,255,255,.38) 50%, transparent 65%);
  transform:translateX(-120%); animation:fd-sheen 4.5s ease-in-out 1.2s infinite; }
@keyframes fd-sheen { 0% { transform:translateX(-120%); } 22%, 100% { transform:translateX(120%); } }
.fd-cta:hover::after { animation-play-state:paused; }
/* Esqueleto de carga */
.fd-skel { background:linear-gradient(90deg, var(--fa-neutral-soft) 25%, color-mix(in srgb, var(--fa-neutral-soft) 40%, transparent) 50%, var(--fa-neutral-soft) 75%);
  background-size:200% 100%; animation:fd-shimmer 1.2s linear infinite; border-radius:8px; }
@keyframes fd-shimmer { to { background-position:-200% 0; } }
/* Microinteracciones */
.fd-panel { transition:border-color .2s ease, box-shadow .2s ease; }
.fd-panel:hover { border-color:color-mix(in srgb, var(--fa-border) 60%, var(--fa-faint)); }
.fd-btn:active { transform:scale(.97); }
.fd-btn { transition:background-color .18s ease, border-color .18s ease, color .18s ease, box-shadow .2s ease, transform .12s ease; }
.fd-btn:disabled { opacity:.55; pointer-events:none; }
.fd-live { position:relative; }
.fd-live::after { content:''; position:absolute; inset:-3px; border-radius:999px; border:2px solid currentColor; opacity:0; animation:fd-ping 1.8s cubic-bezier(0,0,.2,1) infinite; }
@keyframes fd-ping { 0% { transform:scale(.6); opacity:.7; } 80%,100% { transform:scale(1.6); opacity:0; } }

@media (prefers-reduced-motion: reduce) {
  .fd-row, .fd-btn, .fd-seg button, .fd-panel { transition:none; }
  .fd-page > *, .fd-page .grid > .fd-panel, .fd-page .fd-stack > .fd-panel, .fd-page .fd-rows > *, .fd-page .fd-cascade > *, .fd-metric, .fd-week-bar, .fd-hbar, .fd-cta::after, .fd-skel { animation:none; }
  .fd-live::after { animation:none; }
}
`;

// Contador que sube desde 0 hasta el valor al montar (easeOutCubic); sin animación si el usuario la reduce
export function CountUp({ value = 0, duration = 900 }) {
    const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : 0));
    const from = useRef(0);

    useEffect(() => {
        if (prefersReducedMotion()) { setShown(value); return; }
        const start = performance.now();
        const origin = from.current;
        let raf;
        const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setShown(Math.round(origin + (value - origin) * eased));
            if (t < 1) raf = requestAnimationFrame(tick);
            else from.current = value;
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [value, duration]);

    return shown.toLocaleString('es-CO');
}

const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const STATUS = {
    confirmada: { label: 'Confirmada', tone: 'ok' },
    realizada: { label: 'Realizada', tone: 'info' },
    pendiente: { label: 'Pendiente', tone: 'warn' },
    reprogramada: { label: 'Reprogramada', tone: 'warn' },
    no_asistio: { label: 'No asistió', tone: 'danger' },
    cancelada: { label: 'Cancelada', tone: 'danger' },
};

/** Convierte 'AAAA-MM-DD' en una fecha local (evita el corrimiento de día que causa new Date('AAAA-MM-DD') en UTC). */
export const parseDate = (ymd) => {
    const [y, m, d] = String(ymd).slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
};
export const fmt = (date, opts) => new Intl.DateTimeFormat('es-CO', opts).format(date);
export const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const hhmm = (t) => t?.substring(0, 5) ?? '';

export function groupByDay(appointments) {
    const groups = new Map();
    appointments.forEach((a) => {
        const label = capitalize(fmt(parseDate(a.fecha), { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''));
        if (!groups.has(label)) groups.set(label, []);
        groups.get(label).push(a);
    });
    return [...groups.entries()];
}

export function PageHeader({ title, subtitle, actions }) {
    return (
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight" style={{ color: 'var(--fa-text)', textWrap: 'balance' }}>{title}</h1>
                <p className="mt-1 text-sm" style={{ color: 'var(--fa-muted)' }}>{subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-2">{actions}</div>
        </header>
    );
}

const METRIC_COLS = { 4: 'lg:grid-cols-4', 5: 'sm:grid-cols-5', 6: 'sm:grid-cols-3 xl:grid-cols-6' };

/**
 * Franja de indicadores.
 * @param {{items: Array<{label: string, value: number|null, prefix?: string, suffix?: string, tone?: string, emphasis?: boolean}>}} props
 *   value null se muestra como "—" (sin datos); tone es un color CSS (p. ej. 'var(--fa-warn)');
 *   emphasis pinta el número con el color de acento.
 */
export function MetricStrip({ items }) {
    return (
        <section aria-label="Indicadores" className="fd-panel mb-6 overflow-hidden">
            <dl className={`fd-metrics grid grid-cols-2 ${METRIC_COLS[items.length] ?? ''}`}>
                {items.map((m, i) => (
                    <div
                        key={m.label}
                        className={`fd-metric px-5 py-4 ${items.length % 2 && i === items.length - 1 ? 'col-span-2 sm:col-span-1' : ''}`}
                        style={{ background: 'var(--fa-surface)', '--fd-m': i }}
                    >
                        <dt className="text-xs font-medium" style={{ color: 'var(--fa-muted)' }}>{m.label}</dt>
                        <dd className="fd-num mt-1 text-2xl font-semibold" style={{ color: m.tone ?? (m.emphasis ? 'var(--fa-accent-text)' : 'var(--fa-text)') }}>
                            {m.value === null ? '—' : <>{m.prefix}<CountUp value={m.value ?? 0} />{m.suffix}</>}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

export function Panel({ title, action, className = '', children }) {
    return (
        <section className={`fd-panel overflow-hidden ${className}`}>
            <div className="fd-panel-head flex items-center justify-between gap-3 px-5 py-4">
                <h2 className="text-sm font-semibold">{title}</h2>
                {action}
            </div>
            {children}
        </section>
    );
}

export const TONES = {
    ok: ['var(--fa-ok-soft)', 'var(--fa-ok)'],
    warn: ['var(--fa-warn-soft)', 'var(--fa-warn)'],
    danger: ['var(--fa-danger-soft)', 'var(--fa-danger)'],
    info: ['var(--fa-info-soft)', 'var(--fa-info)'],
    neutral: ['var(--fa-neutral-soft)', 'var(--fa-muted)'],
};

export function Pill({ tone = 'neutral', live = false, children }) {
    const [bg, fg] = TONES[tone] ?? TONES.neutral;
    return (
        <span className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ background: bg, color: fg }}>
            <span className={`h-1.5 w-1.5 rounded-full ${live ? 'fd-live' : ''}`} style={{ background: 'currentColor' }} aria-hidden="true" />
            {children}
        </span>
    );
}

export function StatusPill({ estado }) {
    const s = STATUS[estado] ?? { label: capitalize(String(estado ?? '').replace(/_/g, ' ')), tone: 'neutral' };
    return <Pill tone={s.tone}>{s.label}</Pill>;
}

export function EmptyState({ title, text, action }) {
    return (
        <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium">{title}</p>
            <p className="mx-auto mt-1 max-w-xs text-sm" style={{ color: 'var(--fa-muted)' }}>{text}</p>
            {action && <div className="mt-3">{action}</div>}
        </div>
    );
}

export const Svg = ({ className, children }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">{children}</svg>
);
export function PlusIcon({ className }) { return <Svg className={className}><path d="M12 5v14M5 12h14" /></Svg>; }
export function ExternalIcon({ className }) { return <Svg className={className}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></Svg>; }
export function VideoIcon({ className }) { return <Svg className={className}><path d="m22 8-6 4 6 4V8Z" /><rect x="2" y="6" width="14" height="12" rx="2" /></Svg>; }
export function PinIcon({ className }) { return <Svg className={className}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></Svg>; }

// Enlace público de reservas de la organización, listo para compartir
export function BookingLinkPanel({ url }) {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            window.prompt('Copia tu enlace de reservas:', url);
        }
    };

    return (
        <section className="fd-panel p-5">
            <h2 className="text-sm font-semibold">Tu enlace de reservas</h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--fa-muted)' }}>Compártelo con tus clientes para que agenden contigo.</p>
            <div className="mt-3 flex items-center gap-2 rounded-lg px-3 py-2" style={{ background: 'var(--fa-surface-2)', border: '1px solid var(--fa-border)' }}>
                <span className="min-w-0 flex-1 truncate text-xs">{url.replace(/^https?:\/\//, '')}</span>
                <a href={url} target="_blank" rel="noreferrer noopener" className="fd-link inline-flex items-center" aria-label="Abrir página de reservas">
                    <ExternalIcon className="h-4 w-4" />
                </a>
            </div>
            <button type="button" onClick={copy} className="fd-btn fd-btn-primary mt-3 w-full justify-center" aria-live="polite">
                {copied ? 'Enlace copiado' : 'Copiar enlace'}
            </button>
        </section>
    );
}

// Estado de cada consultor en este momento
export const STATUS_NOW = {
    in_session: { label: 'En cita', tone: 'info', dot: 'var(--fa-accent)' },
    free: { label: 'Libre', tone: 'ok', dot: 'var(--fa-ok)' },
    off: { label: 'No trabaja hoy', tone: 'neutral', dot: 'var(--fa-faint)' },
    blocked: { label: 'Bloqueado hoy', tone: 'danger', dot: 'var(--fa-danger)' },
    no_schedule: { label: 'Sin horario', tone: 'warn', dot: 'var(--fa-warn)' },
};

export function statusDetail(m) {
    if (m.status === 'in_session') return `${m.current?.service ?? 'Cita'} · termina ${m.current?.end}`;
    if (m.next) return `Próxima: ${m.next.start} · ${m.next.service ?? ''}`;
    if (m.status === 'no_schedule') return 'No puede recibir reservas';
    if (m.todayCount) return 'Sin más citas hoy';
    return 'Sin citas hoy';
}
