import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

// Color fijo por plan (sigue a la entidad, no al orden). Validado con la skill dataviz en ambos temas.
const PLAN_COLORS = {
    light: { basico: '#0d9488', profesional: '#2563eb', empresarial: '#d97706' },
    dark: { basico: '#0f9f8f', profesional: '#3b82f6', empresarial: '#cc7a08' },
};
const INK = {
    light: { axis: '#526179', grid: '#e3e8f0', surface: '#ffffff', cursor: 'rgba(37,99,235,.06)', accent: '#2563eb' },
    dark: { axis: '#a3a3ad', grid: '#26262b', surface: '#0c0c0e', cursor: 'rgba(255,255,255,.05)', accent: '#3b82f6' },
};

const money = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const count = new Intl.NumberFormat('es-CO');
const moneyAxis = (v) => (v >= 1000 ? `$${(v / 1000).toLocaleString('es-CO', { maximumFractionDigits: 1 })} k` : `$${v}`);

const periodLabel = (key, long = false) => {
    if (!key.includes('-')) return key;
    const [y, m] = key.split('-').map(Number);
    const opts = long ? { month: 'long', year: 'numeric' } : { month: 'short', year: '2-digit' };
    return new Intl.DateTimeFormat('es-CO', opts).format(new Date(y, m - 1, 1)).replace('.', '');
};
const tooltipTitle = (r) => {
    const base = periodLabel(r.key, true);
    const label = r.meses && r.meses < 12 ? `${base} · ${r.meses} ${r.meses === 1 ? 'mes' : 'meses'} con datos` : base;
    return label.charAt(0).toUpperCase() + label.slice(1);
};

const TRIPTYCH_CSS = `
.fp-cards { display:grid; gap:20px; grid-template-columns:1fr; }
@media (min-width: 768px) { .fp-cards { grid-template-columns:1fr 1fr; } .fp-cards > :last-child { grid-column:1 / -1; width:calc((100% - 20px) / 2); justify-self:center; } }
@media (min-width: 1280px) { .fp-cards { grid-template-columns:1fr 1fr 1fr; } .fp-cards > :last-child { grid-column:auto; width:auto; justify-self:stretch; } }

.fp-card {
    --fp-border: rgba(37,99,235,.14);
    --fp-panel-a: rgba(255,255,255,.96); --fp-panel-b: rgba(241,246,255,.96); --fp-glow: rgba(45,212,191,.16);
    position:relative; display:grid; grid-template-rows:72% 28%; height:470px; overflow:hidden;
    background:var(--fa-surface); border:1px solid var(--fp-border); border-radius:20px;
    box-shadow: 0 14px 34px rgba(15,35,70,.09), 0 2px 6px rgba(15,35,70,.04);
}
.fa-dark-vars .fp-card {
    --fp-border: rgba(255,255,255,.08);
    --fp-panel-a: rgba(22,22,26,.96); --fp-panel-b: rgba(14,14,17,.96); --fp-glow: rgba(59,130,246,.14);
    box-shadow: 0 14px 34px rgba(0,0,0,.5), 0 2px 6px rgba(0,0,0,.3);
}
.fp-panel {
    position:relative; margin:10px 10px 0; overflow:hidden; border-radius:14px 14px 12px 12px;
    background: radial-gradient(circle at 50% 80%, var(--fp-glow), transparent 55%), linear-gradient(180deg, var(--fp-panel-a), var(--fp-panel-b));
    border:1px solid var(--fp-border);
}
.fp-copy { position:relative; padding:20px 24px 18px; }
.fp-copy h2 { margin:0 0 4px; font-size:20px; font-weight:600; letter-spacing:-.02em; line-height:1.15; color:var(--fa-text); }
.fp-copy p { margin:0; max-width:24ch; font-size:14px; line-height:1.35; color:var(--fa-muted); }
.fp-corner {
    position:absolute; right:22px; bottom:22px; width:40px; height:40px; border-radius:50%;
    display:grid; place-items:center; background:var(--fa-accent-soft); color:var(--fa-accent-text);
}
.fp-chip {
    display:inline-flex; align-items:center; gap:6px; height:28px; padding:0 12px; border-radius:999px;
    background:var(--fa-accent); color:#fff; font-size:12px; font-weight:600;
    box-shadow:0 0 0 1px var(--fa-accent), 0 4px 12px rgba(37,99,235,.28); border:2px solid var(--fa-surface);
}
.fp-tag {
    display:inline-flex; align-items:center; gap:5px; height:24px; padding:0 8px; border-radius:999px; white-space:nowrap;
    background:var(--fa-surface); color:var(--fa-text); font-size:11px; font-weight:600;
    box-shadow:0 2px 8px rgba(0,0,0,.08); border:1px solid var(--fp-border);
}
.fp-kicker-num { font-size:44px; font-weight:700; letter-spacing:-.03em; line-height:1; color:var(--fa-text); }
.fp-delta { font-size:13px; font-weight:600; color:var(--fa-ok); }
.fp-entrance-pending .fp-card { opacity:0; }
.fp-entrance-active .fp-card, .fp-entrance-active .fp-panel, .fp-entrance-active .fp-copy,
.fp-entrance-active .fp-copy h2, .fp-entrance-active .fp-copy p, .fp-entrance-active .fp-corner { will-change: opacity, transform, clip-path; }
@media (prefers-reduced-motion: reduce) { .fp-entrance-pending .fp-card { opacity:1; } }
`;

function useIsDark() {
    const read = () => typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark';
    const [dark, setDark] = useState(read);
    useEffect(() => {
        const obs = new MutationObserver(() => setDark(read()));
        obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        return () => obs.disconnect();
    }, []);
    return dark;
}

/* Entrada coreografiada (Web Animations API): la tarjeta central primero, luego las laterales. */
function useEntrance(ref) {
    useLayoutEffect(() => {
        const root = ref.current;
        const canAnimate = root && typeof root.animate === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!canAnimate) return;

        root.classList.add('fp-entrance-pending');
        const running = [];
        const reveal = () => {
            running.forEach((a) => a.cancel());
            root.classList.remove('fp-entrance-pending', 'fp-entrance-active');
        };
        const fallback = setTimeout(reveal, 3000);
        let raf1;
        let raf2;

        raf1 = requestAnimationFrame(() => {
            raf2 = requestAnimationFrame(() => {
                try {
                    const cards = [...root.querySelectorAll('.fp-card')];
                    const rects = cards.map((c) => c.getBoundingClientRect());
                    const top = Math.min(...rects.map((r) => r.top));
                    const singleRow = rects.every((r) => Math.abs(r.top - top) <= Math.max(4, r.height * 0.04));
                    const viewportCenter = window.innerWidth / 2;
                    const compact = window.innerWidth <= 512;
                    const rise = compact ? 11 : 16;
                    const easePlace = 'cubic-bezier(.16,1,.3,1)';
                    const easeWipe = 'cubic-bezier(.24,.86,.28,1)';

                    const order = singleRow
                        ? [1, ...[0, 2].sort((a, b) => Math.abs(rects[a].left + rects[a].width / 2 - viewportCenter) - Math.abs(rects[b].left + rects[b].width / 2 - viewportCenter))]
                        : cards.map((_, i) => i).sort((a, b) => rects[a].top - rects[b].top || rects[a].left - rects[b].left);

                    root.classList.add('fp-entrance-active');
                    root.classList.remove('fp-entrance-pending');

                    order.forEach((index, pos) => {
                        const card = cards[index];
                        if (!card) return;
                        const primary = singleRow && index === 1;
                        const delay = singleRow ? (primary ? 60 : 245 + (pos - 1) * 85) : 70 + pos * 115;
                        const offset = rects[index].left + rects[index].width / 2 - viewportCenter;
                        const drift = singleRow && !primary ? -Math.sign(offset) * Math.min(window.innerWidth * 0.018, 7) : 0;
                        const layer = (el, frames, opts) => el && running.push(el.animate(frames, { fill: 'both', ...opts }));

                        layer(card, [{ opacity: 0, transform: `translate3d(${drift}px, ${rise}px, 0) scale(.985)` }, { opacity: 1, transform: 'none' }],
                            { duration: compact ? 780 : primary ? 960 : 900, delay, easing: easePlace });
                        layer(card.querySelector('.fp-panel'), [{ opacity: 0, transform: 'scale(.994)', clipPath: `inset(0 0 ${compact ? 26 : 34}% 0)` }, { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0 0)' }],
                            { duration: compact ? 620 : 720, delay: delay + 200, easing: easeWipe });
                        layer(card.querySelector('.fp-copy'), [{ opacity: 0, transform: `translate3d(0, ${compact ? 8 : 11}px, 0)` }, { opacity: 1, transform: 'none' }],
                            { duration: compact ? 540 : 620, delay: delay + 330, easing: easePlace });
                        layer(card.querySelector('.fp-copy h2'), [{ opacity: 0, clipPath: 'inset(-30% 0 100% 0)' }, { opacity: 1, clipPath: 'inset(-30% 0 -30% 0)' }],
                            { duration: compact ? 470 : 540, delay: delay + 350, easing: easeWipe });
                        layer(card.querySelector('.fp-copy p'), [{ opacity: 0, clipPath: 'inset(-30% 0 100% 0)' }, { opacity: 1, clipPath: 'inset(-30% 0 -30% 0)' }],
                            { duration: compact ? 430 : 490, delay: delay + 450, easing: easeWipe });
                        layer(card.querySelector('.fp-corner'), [{ opacity: 0, transform: 'scale(.88)' }, { opacity: 1, transform: 'none' }],
                            { duration: compact ? 340 : 400, delay: delay + 540, easing: easePlace });
                    });

                    Promise.all(running.map((a) => a.finished)).then(() => { clearTimeout(fallback); reveal(); }, () => {});
                } catch {
                    clearTimeout(fallback);
                    reveal();
                }
            });
        });

        return () => {
            cancelAnimationFrame(raf1);
            cancelAnimationFrame(raf2);
            clearTimeout(fallback);
            reveal();
        };
    }, [ref]);
}

export default function PlatformCharts({ metrics }) {
    const [mode, setMode] = useState('month');
    const rootRef = useRef(null);
    useEntrance(rootRef);

    const dark = useIsDark();
    const colors = PLAN_COLORS[dark ? 'dark' : 'light'];
    const ink = INK[dark ? 'dark' : 'light'];
    const plans = metrics.plans;
    const colorOf = (slug) => colors[slug] ?? ink.axis;

    const series = mode === 'month' ? metrics.monthly : metrics.yearly;
    const data = useMemo(() => series.map((r) => ({ ...r, label: periodLabel(r.key) })), [series]);

    const currentYear = String(new Date().getFullYear());
    const periodRows = mode === 'month' ? metrics.monthly : metrics.yearly.filter((r) => r.key === currentYear);
    const rangeLabel = mode === 'month' ? 'últimos 12 meses' : `en ${currentYear}`;
    const periodRevenue = periodRows.reduce((a, r) => a + r.ingresos, 0);
    const periodNew = periodRows.reduce((a, r) => a + r.nuevas, 0);

    // Con menos de dos meses de historia (base recién sembrada) no hay crecimiento que calcular
    const monthly = metrics.monthly ?? [];
    const prev = monthly.length >= 2 ? monthly[monthly.length - 2] : null;
    const last = monthly[monthly.length - 1] ?? null;
    const mrrGrowth = prev?.ingresos && last ? ((last.ingresos - prev.ingresos) / prev.ingresos) * 100 : null;

    const axisProps = { tick: { fill: ink.axis, fontSize: 11 }, tickLine: false, axisLine: { stroke: ink.grid } };

    return (
        <section aria-label="Métricas de la plataforma" className="fd-own-motion mb-6">
            <style dangerouslySetInnerHTML={{ __html: TRIPTYCH_CSS }} />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm" style={{ color: 'var(--fa-muted)' }}>
                    Cifras estimadas: precio mensual del plan por cada mes que la organización estuvo activa.
                </p>
                <div role="group" aria-label="Agrupar por" className="fd-seg">
                    <button type="button" aria-pressed={mode === 'month'} onClick={() => setMode('month')}>Mes</button>
                    <button type="button" aria-pressed={mode === 'year'} onClick={() => setMode('year')}>Año</button>
                </div>
            </div>

            <div ref={rootRef} className="fp-cards">
                {/* 1 · Ingresos */}
                <article className="fp-card">
                    <div className="fp-panel" aria-label="Ingresos estimados por plan">
                        <div className="absolute left-4 right-4 top-3 z-10 flex items-center justify-between gap-2">
                            <span className="fp-chip fd-num">{money.format(periodRevenue)}</span>
                            <span className="text-xs" style={{ color: 'var(--fa-muted)' }}>{rangeLabel}</span>
                        </div>
                        <div className="absolute inset-x-1 bottom-1 top-12">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data} margin={{ top: 8, right: 10, left: 0, bottom: 0 }} barCategoryGap={mode === 'month' ? '20%' : '38%'}>
                                    <CartesianGrid vertical={false} stroke={ink.grid} />
                                    <XAxis dataKey="label" {...axisProps} interval="preserveStartEnd" minTickGap={8} />
                                    <YAxis {...axisProps} axisLine={false} width={44} tickFormatter={moneyAxis} />
                                    <Tooltip cursor={{ fill: ink.cursor }} content={<RevenueTooltip plans={plans} colorOf={colorOf} />} />
                                    {plans.map((p, i) => (
                                        <Bar key={p.slug} dataKey={`ingresos_${p.slug}`} name={p.nombre} stackId="ingresos"
                                            fill={colorOf(p.slug)} stroke={ink.surface} strokeWidth={1}
                                            radius={i === plans.length - 1 ? [4, 4, 0, 0] : 0} isAnimationActive={false} />
                                    ))}
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="fp-copy">
                        <h2>Ingresos estimados</h2>
                        <p>Por plan, {mode === 'month' ? 'mes a mes' : 'año a año'}.</p>
                        <span className="fp-corner"><ChartIcon /></span>
                    </div>
                </article>

                {/* 2 · Organizaciones (tarjeta ancla) */}
                <article className="fp-card">
                    <div className="fp-panel" aria-label="Organizaciones nuevas">
                        <div className="absolute left-5 top-4 z-10">
                            <p className="mb-1 text-xs font-medium" style={{ color: 'var(--fa-muted)' }}>Organizaciones activas</p>
                            <div className="flex items-baseline gap-3">
                                <span className="fp-kicker-num fd-num">{count.format(metrics.activeOrganizations)}</span>
                                <span className="fp-delta">+{count.format(periodNew)} {rangeLabel}</span>
                            </div>
                        </div>
                        <div className="absolute inset-x-1 bottom-1 top-24">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data} margin={{ top: 8, right: 10, left: 0, bottom: 0 }} barCategoryGap={mode === 'month' ? '26%' : '42%'}>
                                    <CartesianGrid vertical={false} stroke={ink.grid} />
                                    <XAxis dataKey="label" {...axisProps} interval="preserveStartEnd" minTickGap={8} />
                                    <YAxis {...axisProps} axisLine={false} width={28} allowDecimals={false} />
                                    <Tooltip cursor={{ fill: ink.cursor }} content={<NewOrgsTooltip plans={plans} colorOf={colorOf} />} />
                                    <Bar dataKey="nuevas" name="Nuevas" fill={ink.accent} radius={[4, 4, 0, 0]} isAnimationActive={false} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className="fp-copy">
                        <h2>Organizaciones</h2>
                        <p>Firmas que se unieron {mode === 'month' ? 'cada mes' : 'cada año'}.</p>
                        <span className="fp-corner"><BuildingIcon /></span>
                    </div>
                </article>

                {/* 3 · Ingreso recurrente */}
                <article className="fp-card">
                    <div className="fp-panel">
                        <div className="absolute left-5 top-4 z-10">
                            <p className="mb-1 text-xs font-medium" style={{ color: 'var(--fa-muted)' }}>Ingreso mensual recurrente</p>
                            <div className="flex items-baseline gap-3">
                                <span className="fp-kicker-num fd-num">{money.format(metrics.mrr)}</span>
                                {mrrGrowth !== null && (
                                    <span className="fp-delta" style={mrrGrowth < 0 ? { color: 'var(--fa-danger)' } : undefined}>
                                        {mrrGrowth >= 0 ? '↑' : '↓'} {Math.abs(mrrGrowth).toFixed(1)} % vs mes anterior
                                    </span>
                                )}
                            </div>
                        </div>
                        <PlanFlow plans={plans} colorOf={colorOf} dark={dark} />
                        <ul className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap gap-1.5" aria-label="Organizaciones activas e ingreso mensual por plan">
                            {plans.map((p) => (
                                <li key={p.slug} className="fp-tag fd-num">
                                    <span className="h-2 w-2 rounded-full" style={{ background: colorOf(p.slug) }} aria-hidden="true" />
                                    {p.nombre} {count.format(p.activas)}
                                    <span style={{ color: 'var(--fa-muted)', fontWeight: 500 }}>${count.format(p.activas * p.precio)}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="fp-copy">
                        <h2>Ingreso recurrente</h2>
                        <p>Lo que aporta cada plan al mes.</p>
                        <span className="fp-corner"><BoltIcon /></span>
                    </div>
                </article>
            </div>

            <details className="mt-4">
                <summary className="fd-link cursor-pointer select-none py-1">Ver los datos en tabla</summary>
                <div className="mt-2 grid gap-4 xl:grid-cols-2">
                    <DataTable
                        caption="Ingresos estimados por plan"
                        columns={['Periodo', ...plans.map((p) => p.nombre), 'Total']}
                        rows={data.map((r) => [tooltipTitle(r), ...plans.map((p) => money.format(r[`ingresos_${p.slug}`])), money.format(r.ingresos)])}
                    />
                    <DataTable
                        caption="Organizaciones nuevas"
                        columns={['Periodo', 'Nuevas', ...plans.map((p) => p.nombre)]}
                        rows={data.map((r) => [tooltipTitle(r), r.nuevas, ...plans.map((p) => r[`nuevas_${p.slug}`])])}
                    />
                </div>
            </details>
        </section>
    );
}

/* Cintas que convergen: cada plan aporta una banda de grosor proporcional a su ingreso mensual. */
function PlanFlow({ plans, colorOf, dark }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const draw = () => {
            const dpr = window.devicePixelRatio || 1;
            const { width: w, height: h } = canvas.getBoundingClientRect();
            if (!w || !h) return;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            const ctx = canvas.getContext('2d');
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);

            const shares = plans.map((p) => p.activas * p.precio);
            const total = shares.reduce((a, b) => a + b, 0) || 1;
            const hold = 0.38;
            const approach = 0.74;
            const sourceSpan = 0.86;
            const gap = 0.04;
            const targetTop = 0.36;
            const targetSpan = 0.16;

            let sourceY = 0.05;
            let targetY = targetTop;
            const bands = plans.map((p, i) => {
                const share = shares[i] / total;
                const band = {
                    color: colorOf(p.slug),
                    s: [sourceY, sourceY + share * (sourceSpan - gap * (plans.length - 1))],
                    t: [targetY, targetY + share * targetSpan],
                };
                sourceY = band.s[1] + gap;
                targetY = band.t[1];
                return band;
            });

            const edge = (ys, yt) => [w * hold, h * ys, w * approach, h * yt, w, h * yt];
            bands.forEach(({ color, s, t }) => {
                ctx.beginPath();
                ctx.moveTo(0, h * s[0]);
                ctx.bezierCurveTo(...edge(s[0], t[0]));
                ctx.lineTo(w, h * t[1]);
                ctx.bezierCurveTo(w * approach, h * t[1], w * hold, h * s[1], 0, h * s[1]);
                ctx.closePath();
                ctx.globalAlpha = dark ? 0.78 : 0.72;
                ctx.fillStyle = color;
                ctx.fill();
            });

            ctx.globalAlpha = 1;
            ctx.lineWidth = Math.max(0.75, w * 0.0014);
            bands.forEach(({ s, t }) => {
                const ys = (s[0] + s[1]) / 2;
                const yt = (t[0] + t[1]) / 2;
                ctx.strokeStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.75)';
                ctx.beginPath();
                ctx.moveTo(0, h * ys);
                ctx.bezierCurveTo(...edge(ys, yt));
                ctx.stroke();
            });
        };

        draw();
        const ro = new ResizeObserver(draw);
        ro.observe(canvas);
        return () => ro.disconnect();
    }, [plans, colorOf, dark]);

    return (
        <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-x-0 block"
            style={{ top: '30%', height: '46%', width: '100%' }}
            role="img"
            aria-label="Aporte de cada plan convergiendo en el ingreso mensual total"
        />
    );
}

function TooltipBox({ title, children }) {
    return (
        <div className="min-w-[11rem] rounded-lg px-3 py-2.5 text-xs" style={{ background: 'var(--fa-surface)', border: '1px solid var(--fa-border)', boxShadow: '0 8px 24px rgba(0,0,0,.18)', color: 'var(--fa-text)' }}>
            <p className="mb-1.5 font-semibold">{title}</p>
            {children}
        </div>
    );
}

function Row({ color, label, value, strong }) {
    return (
        <div className="flex items-center gap-2 py-0.5">
            {color ? <span className="h-2 w-2 rounded-sm" style={{ background: color }} aria-hidden="true" /> : <span className="w-2" />}
            <span style={{ color: strong ? 'var(--fa-text)' : 'var(--fa-muted)' }}>{label}</span>
            <span className={`fd-num ml-auto pl-4 ${strong ? 'font-semibold' : ''}`}>{value}</span>
        </div>
    );
}

function RevenueTooltip({ active, payload, plans, colorOf }) {
    if (!active || !payload?.length) return null;
    const r = payload[0].payload;
    return (
        <TooltipBox title={tooltipTitle(r)}>
            {[...plans].reverse().map((p) => (
                <Row key={p.slug} color={colorOf(p.slug)} label={p.nombre} value={money.format(r[`ingresos_${p.slug}`])} />
            ))}
            <div className="my-1 h-px" style={{ background: 'var(--fa-border)' }} />
            <Row label="Total" value={money.format(r.ingresos)} strong />
        </TooltipBox>
    );
}

function NewOrgsTooltip({ active, payload, plans, colorOf }) {
    if (!active || !payload?.length) return null;
    const r = payload[0].payload;
    return (
        <TooltipBox title={tooltipTitle(r)}>
            <Row label="Nuevas" value={count.format(r.nuevas)} strong />
            {plans.filter((p) => r[`nuevas_${p.slug}`] > 0).map((p) => (
                <Row key={p.slug} color={colorOf(p.slug)} label={p.nombre} value={count.format(r[`nuevas_${p.slug}`])} />
            ))}
        </TooltipBox>
    );
}

function DataTable({ caption, columns, rows }) {
    return (
        <div className="fd-panel overflow-x-auto p-2">
            <table className="fd-num w-full text-left text-xs">
                <caption className="px-2 py-1.5 text-left text-xs font-semibold" style={{ color: 'var(--fa-text)' }}>{caption}</caption>
                <thead>
                    <tr style={{ color: 'var(--fa-muted)' }}>
                        {columns.map((c) => <th key={c} scope="col" className="whitespace-nowrap px-2 py-1.5 font-medium">{c}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row[0]} style={{ borderTop: '1px solid var(--fa-border)' }}>
                            {row.map((cell, i) => <td key={i} className="whitespace-nowrap px-2 py-1.5">{cell}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

const Svg = ({ children }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
function ChartIcon() { return <Svg><path d="M3 3v18h18" /><path d="M7 15v3M11 11v7M15 8v10M19 5v13" /></Svg>; }
function BuildingIcon() { return <Svg><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v8h20v-8a2 2 0 0 0-2-2h-2M10 6h4M10 10h4M10 14h4" /></Svg>; }
function BoltIcon() { return <Svg><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" /></Svg>; }
