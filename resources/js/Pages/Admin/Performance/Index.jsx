import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DASH_CSS, EmptyState, MetricStrip, PageHeader, Pill, Svg, capitalize, fmt } from '@/Components/Admin/DashboardKit';

const TABLE_CSS = `
.fp-table { width:100%; border-collapse:collapse; font-size:14px; }
.fp-table th { font-size:12px; font-weight:500; color:var(--fa-muted); text-align:right; padding:0; border-bottom:1px solid var(--fa-border); white-space:nowrap; }
.fp-table th:first-child, .fp-table td:first-child { text-align:left; }
.fp-table th button { display:inline-flex; align-items:center; gap:4px; padding:12px 16px; width:100%; justify-content:flex-end; color:inherit; font:inherit; }
.fp-table th:first-child button { justify-content:flex-start; padding-left:20px; }
.fp-table th button:hover, .fp-table th[aria-sort]:not([aria-sort="none"]) button { color:var(--fa-text); }
.fp-table th button:focus-visible { outline:2px solid var(--fa-accent); outline-offset:-2px; border-radius:6px; }
.fp-table td { padding:12px 16px; text-align:right; border-bottom:1px solid var(--fa-border); font-variant-numeric:tabular-nums; }
.fp-table td:first-child { padding-left:20px; }
.fp-table tbody tr { transition:background-color .18s ease; }
.fp-table tbody tr:hover { background:var(--fa-surface-2); }
.fp-table tfoot td { font-weight:600; border-bottom:none; background:var(--fa-surface-2); }
.fp-zero { color:var(--fa-faint); }
`;

const COLUMNS = [
    { key: 'name', label: 'Consultor' },
    { key: 'total', label: 'Citas' },
    { key: 'done', label: 'Realizadas' },
    { key: 'noShow', label: 'No asistió' },
    { key: 'cancelled', label: 'Canceladas' },
    { key: 'unclosed', label: 'Sin cerrar' },
    { key: 'attendance', label: 'Asistencia' },
    { key: 'hoursServed', label: 'Horas atendidas' },
    { key: 'occupancy', label: 'Ocupación' },
];

const monthLabel = (ym) => {
    const [y, m] = ym.split('-').map(Number);
    return capitalize(fmt(new Date(y, m - 1, 1), { month: 'long', year: 'numeric' }));
};
const shiftMonth = (ym, delta) => {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const hoursText = (h) => `${String(h).replace('.', ',')} h`;

function Num({ value, tone }) {
    if (!value) return <span className="fp-zero">0</span>;
    return <span style={tone ? { color: tone, fontWeight: 600 } : undefined}>{value}</span>;
}

function Percent({ value, warnBelow = 70 }) {
    if (value === null || value === undefined) return <span className="fp-zero">—</span>;
    const low = value < warnBelow;
    return (
        <span className="inline-flex items-center justify-end gap-2">
            <span className="hidden h-1.5 w-12 overflow-hidden rounded-full sm:inline-block" style={{ background: 'var(--fa-neutral-soft)' }} aria-hidden="true">
                <span className="fd-hbar block h-full rounded-full" style={{ width: `${value}%`, background: low ? 'var(--fa-warn)' : 'var(--fa-accent)' }} />
            </span>
            <span style={{ color: low ? 'var(--fa-warn)' : 'var(--fa-text)' }}>{value}%</span>
        </span>
    );
}

export default function Index({ month, isCurrentMonth, performance }) {
    const [sort, setSort] = useState({ key: 'total', dir: 'desc' });
    const { rows = [], totals } = performance;

    const sorted = useMemo(() => {
        const dir = sort.dir === 'asc' ? 1 : -1;
        return [...rows].sort((a, b) => {
            const x = a[sort.key], y = b[sort.key];
            if (sort.key === 'name') return x.localeCompare(y, 'es') * dir;
            // Los vacíos (sin datos) siempre al final
            if (x === null && y === null) return 0;
            if (x === null) return 1;
            if (y === null) return -1;
            return (x - y) * dir;
        });
    }, [rows, sort]);

    const toggleSort = (key) => setSort((s) => ({ key, dir: s.key === key && s.dir === 'desc' ? 'asc' : key === 'name' ? 'asc' : 'desc' }));
    const goTo = (ym) => router.get(route('admin.performance.index'), { mes: ym }, { preserveScroll: true });

    return (
        <AdminLayout currentRoute="admin.performance.index">
            <Head title="Desempeño del equipo" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS + TABLE_CSS }} />

            <div className="fd-page mx-auto w-full max-w-7xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title="Desempeño del equipo"
                    subtitle="Cómo le fue a cada consultor en el mes. Haz clic en una columna para ordenar."
                    actions={<>
                        <a href={route('admin.performance.export', { mes: month })} className="fd-btn fd-btn-secondary" download>
                            <Svg className="h-4 w-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></Svg>
                            Exportar a Excel
                        </a>
                        <div className="flex items-center gap-1 rounded-xl p-1" style={{ background: 'var(--fa-surface)', border: '1px solid var(--fa-border)' }}>
                            <button type="button" onClick={() => goTo(shiftMonth(month, -1))} className="fd-btn fd-btn-secondary" style={{ height: 32, padding: '0 10px', border: 'none' }} aria-label="Mes anterior">
                                <Svg className="h-4 w-4"><path d="m15 18-6-6 6-6" /></Svg>
                            </button>
                            <span className="min-w-[9.5rem] text-center text-sm font-semibold" aria-live="polite">{monthLabel(month)}</span>
                            <button type="button" onClick={() => goTo(shiftMonth(month, 1))} disabled={isCurrentMonth} className="fd-btn fd-btn-secondary" style={{ height: 32, padding: '0 10px', border: 'none' }} aria-label="Mes siguiente">
                                <Svg className="h-4 w-4"><path d="m9 18 6-6-6-6" /></Svg>
                            </button>
                        </div>
                    </>}
                />

                {totals && (
                    <MetricStrip
                        items={[
                            { label: 'Citas del mes', value: totals.total, emphasis: true },
                            { label: 'Realizadas', value: totals.done },
                            { label: 'No asistió', value: totals.noShow },
                            { label: 'Asistencia', value: totals.attendance, suffix: '%' },
                            { label: 'Sin cerrar', value: totals.unclosed, tone: totals.unclosed ? 'var(--fa-warn)' : undefined },
                            { label: 'Horas atendidas', value: Math.round(totals.hoursServed), suffix: ' h' },
                        ]}
                    />
                )}

                <section className="fd-panel overflow-hidden">
                    {sorted.length ? (
                        <div className="overflow-x-auto">
                            <table className="fp-table">
                                <caption className="sr-only">Desempeño por consultor en {monthLabel(month)}</caption>
                                <thead>
                                    <tr>
                                        {COLUMNS.map((c) => {
                                            const active = sort.key === c.key;
                                            return (
                                                <th key={c.key} scope="col" aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                                                    <button type="button" onClick={() => toggleSort(c.key)}>
                                                        {c.label}
                                                        <span aria-hidden="true" style={{ opacity: active ? 1 : 0.35 }}>{active && sort.dir === 'asc' ? '↑' : '↓'}</span>
                                                    </button>
                                                </th>
                                            );
                                        })}
                                    </tr>
                                </thead>
                                <tbody className="fd-cascade">
                                    {sorted.map((r) => (
                                        <tr key={r.id}>
                                            <td>
                                                <Link href={route('admin.professionals.show', r.id)} className="group flex items-center gap-3">
                                                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                                                        style={{ background: 'var(--fa-accent-soft)', color: 'var(--fa-accent-text)' }} aria-hidden="true">
                                                        {r.name.charAt(0)}
                                                    </span>
                                                    <span className="min-w-0">
                                                        <span className="flex items-center gap-2 font-medium group-hover:underline" style={{ textUnderlineOffset: 3 }}>
                                                            {r.name}{!r.active && <Pill tone="neutral">Inactivo</Pill>}
                                                        </span>
                                                        <span className="block truncate text-xs" style={{ color: 'var(--fa-muted)' }}>{r.specialty}</span>
                                                    </span>
                                                </Link>
                                            </td>
                                            <td className="font-semibold"><Num value={r.total} /></td>
                                            <td><Num value={r.done} /></td>
                                            <td><Num value={r.noShow} /></td>
                                            <td><Num value={r.cancelled} /></td>
                                            <td><Num value={r.unclosed} tone="var(--fa-warn)" /></td>
                                            <td><Percent value={r.attendance} /></td>
                                            <td>{r.hoursServed ? hoursText(r.hoursServed) : <span className="fp-zero">0 h</span>}</td>
                                            <td><Percent value={r.occupancy} warnBelow={0} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                                {totals && sorted.length > 1 && (
                                    <tfoot>
                                        <tr>
                                            <td>Equipo</td>
                                            <td>{totals.total}</td>
                                            <td>{totals.done}</td>
                                            <td>{totals.noShow}</td>
                                            <td>{totals.cancelled}</td>
                                            <td>{totals.unclosed}</td>
                                            <td>{totals.attendance === null ? '—' : `${totals.attendance}%`}</td>
                                            <td>{hoursText(totals.hoursServed)}</td>
                                            <td />
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    ) : (
                        <EmptyState title="Sin consultores activos" text="Agrega a tu equipo para ver su desempeño."
                            action={<Link href={route('admin.professionals.create')} className="fd-link">Agregar consultor</Link>} />
                    )}
                </section>

                <p className="mt-4 text-xs" style={{ color: 'var(--fa-faint)' }}>
                    Asistencia: realizadas sobre realizadas más "no asistió". Ocupación: horas reservadas sobre horas abiertas en su horario del mes.
                    Se resalta en ámbar una asistencia menor al 70%.
                </p>
            </div>
        </AdminLayout>
    );
}
