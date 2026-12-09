import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DASH_CSS, EmptyState, PageHeader, Pill, Svg, capitalize, fmt } from '@/Components/Admin/DashboardKit';

const PAGE_CSS = `
.ac-input { height:38px; border:1px solid var(--fa-border); border-radius:10px; padding:0 12px 0 36px; font-size:14px; background:var(--fa-surface); color:var(--fa-text); width:100%; }
.ac-input:focus { outline:none; border-color:var(--fa-accent); box-shadow:0 0 0 3px var(--fa-accent-soft); }
.ac-day { position:sticky; top:0; z-index:1; padding:8px 20px; font-size:12px; font-weight:600; color:var(--fa-muted); background:var(--fa-surface-2); border-bottom:1px solid var(--fa-border); }
.ac-dot { width:30px; height:30px; flex-shrink:0; border-radius:9px; display:flex; align-items:center; justify-content:center; }
`;

// Tono según la gravedad de la acción: eliminar/cancelar en rojo, crear en verde, cierres informativos
const ACTION_TONE = {
    eliminado: 'danger', cancelada: 'danger', no_asistio: 'warn',
    creado: 'ok', creada: 'ok', realizada: 'ok',
    reprogramada: 'info', actualizado: 'neutral', aprobado: 'ok', rechazado: 'danger',
};
const ACTION_LABEL = {
    creado: 'Creado', actualizado: 'Editado', eliminado: 'Eliminado', aprobado: 'Aprobado', rechazado: 'Rechazado',
    creada: 'Reservada', reprogramada: 'Reprogramada', cancelada: 'Cancelada',
    realizada: 'Realizada', no_asistio: 'No asistió', confirmada: 'Confirmada', pendiente: 'Pendiente',
};
const AREA_LABEL = { cita: 'Cita', consultor: 'Consultor', usuario: 'Usuario', servicio: 'Servicio', organizacion: 'Organización' };
const ROLE_LABEL = { superadmin: 'Superadmin', admin: 'Admin', professional: 'Consultor', client: 'Cliente', user: 'Cliente' };

const AREA_ICON = {
    cita: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    consultor: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    usuario: <><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" /></>,
    servicio: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></>,
};

const dayLabel = (iso) => {
    const d = new Date(iso);
    const today = new Date();
    const yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Hoy';
    if (d.toDateString() === yesterday.toDateString()) return 'Ayer';
    return capitalize(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }));
};

export default function Index({ entries, filters, limit }) {
    const [query, setQuery] = useState('');

    const apply = (next) => router.get(route('admin.activity.index'), { ...filters, ...next }, { preserveState: true, preserveScroll: true, replace: true });

    const groups = useMemo(() => {
        const q = query.trim().toLowerCase();
        const map = new Map();
        entries
            .filter((e) => !q || [e.descripcion, e.actor, e.referencia].some((v) => v?.toLowerCase().includes(q)))
            .forEach((e) => {
                const label = dayLabel(e.fecha);
                if (!map.has(label)) map.set(label, []);
                map.get(label).push(e);
            });
        return [...map.entries()];
    }, [entries, query]);

    return (
        <AdminLayout currentRoute="admin.activity.index">
            <Head title="Actividad" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS + PAGE_CSS }} />

            <div className="fd-page mx-auto w-full max-w-5xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title="Actividad"
                    subtitle="Quién hizo qué en tu consultora: citas, consultores, usuarios y servicios."
                />

                <section className="fd-panel mb-5 flex flex-wrap items-center gap-3 p-3" aria-label="Filtros">
                    <div className="relative min-w-[220px] flex-1">
                        <Svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>
                        <input type="search" className="ac-input" placeholder="Buscar por persona, código o detalle" aria-label="Buscar"
                            value={query} onChange={(e) => setQuery(e.target.value)} />
                    </div>
                    <div className="fd-seg" role="group" aria-label="Tipo">
                        {[['todo', 'Todo'], ['citas', 'Citas'], ['equipo', 'Equipo y ajustes']].map(([v, l]) => (
                            <button key={v} type="button" aria-pressed={filters.tipo === v} onClick={() => apply({ tipo: v })}>{l}</button>
                        ))}
                    </div>
                    <div className="fd-seg" role="group" aria-label="Periodo">
                        {[7, 30, 90].map((d) => (
                            <button key={d} type="button" aria-pressed={filters.dias === d} onClick={() => apply({ dias: d })}>{d} días</button>
                        ))}
                    </div>
                </section>

                <section className="fd-panel overflow-hidden">
                    {groups.length ? groups.map(([label, items]) => (
                        <div key={label}>
                            <h2 className="ac-day">{label}</h2>
                            <ul className="fd-rows">
                                {items.map((e) => (
                                    <li key={e.id} className="fd-row flex items-start gap-3 px-5 py-3.5">
                                        <span className="ac-dot" style={{ background: 'var(--fa-neutral-soft)', color: 'var(--fa-muted)' }} aria-hidden="true">
                                            <Svg className="h-4 w-4">{AREA_ICON[e.area] ?? AREA_ICON.servicio}</Svg>
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm">
                                                {e.descripcion}
                                                {e.referencia && <span className="ml-1.5 font-mono text-xs" style={{ color: 'var(--fa-muted)' }}>{e.referencia}</span>}
                                            </p>
                                            <p className="mt-0.5 text-xs" style={{ color: 'var(--fa-muted)' }}>
                                                {e.actor
                                                    ? <><span style={{ color: 'var(--fa-text)' }}>{e.actor}</span>{e.actorRol && ` · ${ROLE_LABEL[e.actorRol] ?? e.actorRol}`}</>
                                                    : 'Portal público / sistema'}
                                                {' · '}{AREA_LABEL[e.area] ?? e.area}
                                            </p>
                                        </div>
                                        <div className="flex flex-shrink-0 flex-col items-end gap-1">
                                            <Pill tone={ACTION_TONE[e.accion] ?? 'neutral'}>{ACTION_LABEL[e.accion] ?? capitalize(e.accion.replace(/_/g, ' '))}</Pill>
                                            <time className="fd-num text-xs" style={{ color: 'var(--fa-faint)' }} dateTime={e.fecha}>
                                                {fmt(new Date(e.fecha), { hour: 'numeric', minute: '2-digit' })}
                                            </time>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )) : (
                        <EmptyState
                            title={entries.length ? 'Nada coincide con la búsqueda' : 'Sin actividad en este periodo'}
                            text={entries.length ? 'Prueba con otro nombre o código.' : 'Aquí aparecerán las reservas, cancelaciones y cambios que haga tu equipo.'}
                        />
                    )}
                </section>

                {entries.length >= limit && (
                    <p className="mt-3 text-center text-xs" style={{ color: 'var(--fa-muted)' }}>
                        Se muestran los {limit} movimientos más recientes. Reduce el periodo para ver menos.
                    </p>
                )}
            </div>
        </AdminLayout>
    );
}
