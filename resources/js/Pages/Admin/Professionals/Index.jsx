import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { DASH_CSS, EmptyState, PageHeader, Pill, PlusIcon, Svg } from '@/Components/Admin/DashboardKit';

const PAGE_CSS = `
.pr-input { height:38px; border:1px solid var(--fa-border); border-radius:10px; padding:0 12px 0 36px; font-size:14px; background:var(--fa-surface); color:var(--fa-text); width:100%; }
.pr-input:focus { outline:none; border-color:var(--fa-accent); box-shadow:0 0 0 3px var(--fa-accent-soft); }
.pr-act { font-size:13px; font-weight:500; padding:6px 10px; border-radius:8px; color:var(--fa-muted); transition:background-color .15s ease, color .15s ease; }
.pr-act:hover { background:var(--fa-neutral-soft); color:var(--fa-text); }
.pr-act.is-danger:hover { background:var(--fa-danger-soft); color:var(--fa-danger); }
`;

export default function Index({ professionals }) {
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('all');
    const [removing, setRemoving] = useState(null);

    const counts = useMemo(() => ({
        all: professionals.length,
        active: professionals.filter((p) => p.is_active).length,
        inactive: professionals.filter((p) => !p.is_active).length,
    }), [professionals]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return professionals
            .filter((p) => status === 'all' || (status === 'active') === !!p.is_active)
            .filter((p) => !q || [p.nombre, p.especialidad, p.email].some((v) => v?.toLowerCase().includes(q)))
            .sort((a, b) => Number(b.is_active) - Number(a.is_active) || a.nombre.localeCompare(b.nombre, 'es'));
    }, [professionals, query, status]);

    return (
        <AdminLayout currentRoute="admin.professionals.index">
            <Head title="Profesionales" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS + PAGE_CSS }} />

            <div className="fd-page mx-auto w-full max-w-7xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title="Profesionales"
                    subtitle={`${counts.active} ${counts.active === 1 ? 'consultor activo' : 'consultores activos'} recibiendo reservas.`}
                    actions={<>
                        <Link href={route('admin.performance.index')} className="fd-btn fd-btn-secondary">Ver desempeño</Link>
                        <Link href={route('admin.professionals.create')} className="fd-btn fd-btn-primary fd-cta"><PlusIcon className="h-4 w-4" /> Agregar consultor</Link>
                    </>}
                />

                <section className="fd-panel mb-5 flex flex-wrap items-center gap-3 p-3" aria-label="Filtros">
                    <div className="relative min-w-[220px] flex-1">
                        <Svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>
                        <input type="search" className="pr-input" placeholder="Buscar por nombre, especialidad o correo" aria-label="Buscar"
                            value={query} onChange={(e) => setQuery(e.target.value)} />
                    </div>
                    <div className="fd-seg" role="group" aria-label="Estado">
                        {[['all', 'Todos'], ['active', 'Activos'], ['inactive', 'Inactivos']].map(([v, l]) => (
                            <button key={v} type="button" aria-pressed={status === v} onClick={() => setStatus(v)}>{l} <span className="fd-num opacity-60">{counts[v]}</span></button>
                        ))}
                    </div>
                </section>

                <section className="fd-panel overflow-hidden">
                    {filtered.length ? (
                        <ul className="fd-rows fd-cascade">
                            {filtered.map((p) => (
                                <li key={p.id} className="fd-row flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4 lg:flex-nowrap">
                                    <Link href={route('admin.professionals.show', p.id)} className="group flex min-w-0 flex-1 items-center gap-3">
                                        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                                            style={{ background: 'var(--fa-accent-soft)', color: 'var(--fa-accent-text)', opacity: p.is_active ? 1 : 0.55 }} aria-hidden="true">
                                            {p.nombre.charAt(0)}
                                        </span>
                                        <span className="min-w-0">
                                            <span className="flex flex-wrap items-center gap-2">
                                                <span className="truncate text-sm font-medium group-hover:underline" style={{ textUnderlineOffset: 3 }}>{p.nombre}</span>
                                                {!p.is_active && <Pill tone="neutral">Inactivo</Pill>}
                                                {p.is_active && !p.user_id && <Pill tone="warn">Sin acceso al panel</Pill>}
                                            </span>
                                            <span className="block truncate text-xs" style={{ color: 'var(--fa-muted)' }}>{p.especialidad} · {p.email}</span>
                                        </span>
                                    </Link>

                                    <div className="w-full min-w-0 lg:w-72">
                                        {p.services?.length ? (
                                            <p className="truncate text-xs" style={{ color: 'var(--fa-muted)' }} title={p.services.map((s) => s.nombre).join(', ')}>
                                                <span className="font-medium" style={{ color: 'var(--fa-text)' }}>{p.services.length} {p.services.length === 1 ? 'servicio' : 'servicios'}:</span> {p.services.map((s) => s.nombre).join(', ')}
                                            </p>
                                        ) : (
                                            <p className="text-xs" style={{ color: 'var(--fa-warn)' }}>Sin servicios asignados</p>
                                        )}
                                    </div>

                                    <div className="w-24 text-right">
                                        <p className="fd-num text-sm font-semibold">{p.appointments_count ?? 0}</p>
                                        <p className="text-[11px]" style={{ color: 'var(--fa-faint)' }}>citas abiertas</p>
                                    </div>

                                    <div className="flex flex-shrink-0 items-center gap-1">
                                        <Link href={route('admin.professionals.show', { professional: p.id, tab: 'disponibilidad' })} className="pr-act">Horario</Link>
                                        <Link href={route('admin.professionals.edit', p.id)} className="pr-act">Editar</Link>
                                        <button type="button" className="pr-act is-danger" onClick={() => setRemoving(p)}>Eliminar</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <EmptyState
                            title={professionals.length ? 'Ningún consultor coincide' : 'Aún no tienes consultores'}
                            text={professionals.length ? 'Prueba con otra búsqueda o estado.' : 'Agrega a tu equipo para empezar a recibir reservas.'}
                            action={!professionals.length && <Link href={route('admin.professionals.create')} className="fd-link">Agregar consultor</Link>}
                        />
                    )}
                </section>
            </div>

            {removing && <RemoveDialog professional={removing} onClose={() => setRemoving(null)} />}
        </AdminLayout>
    );
}

function RemoveDialog({ professional: p, onClose }) {
    const [processing, setProcessing] = useState(false);
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const remove = () => {
        setProcessing(true);
        router.delete(route('admin.professionals.destroy', p.id), { preserveScroll: true, onFinish: onClose });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.45)' }} onClick={onClose}>
            <div role="dialog" aria-modal="true" aria-labelledby="pr-remove-title" className="fd-panel w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
                <h2 id="pr-remove-title" className="text-base font-semibold">¿Eliminar a {p.nombre}?</h2>
                <p className="mt-2 text-sm" style={{ color: 'var(--fa-muted)' }}>
                    Dejará de aparecer en tu página de reservas.
                    {p.appointments_count > 0 && <> Tiene <strong style={{ color: 'var(--fa-text)' }}>{p.appointments_count} {p.appointments_count === 1 ? 'cita abierta' : 'citas abiertas'}</strong>; revísalas antes de continuar.</>}
                </p>
                <p className="mt-2 text-sm" style={{ color: 'var(--fa-muted)' }}>Si solo quieres pausarlo, edítalo y márcalo como inactivo.</p>
                <div className="mt-6 flex justify-end gap-2">
                    <button type="button" autoFocus onClick={onClose} className="fd-btn fd-btn-secondary">Volver</button>
                    <button type="button" onClick={remove} disabled={processing} className="fd-btn" style={{ background: 'var(--fa-danger)', color: '#fff' }}>
                        {processing ? 'Eliminando…' : 'Eliminar consultor'}
                    </button>
                </div>
            </div>
        </div>
    );
}
