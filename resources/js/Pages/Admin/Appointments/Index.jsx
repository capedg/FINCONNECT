import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { DASH_CSS, EmptyState, PageHeader, Pill, PlusIcon, StatusPill, Svg, capitalize, fmt, hhmm, parseDate } from '@/Components/Admin/DashboardKit';

const OPEN = ['pendiente', 'confirmada', 'reprogramada'];
const todayKey = () => new Date().toLocaleDateString('en-CA');
const shortDate = (s) => capitalize(fmt(parseDate(s), { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''));

const PAGE_CSS = `
.ap-table { width:100%; border-collapse:collapse; font-size:14px; }
.ap-table th { font-size:12px; font-weight:500; color:var(--fa-muted); text-align:left; padding:12px 16px; border-bottom:1px solid var(--fa-border); white-space:nowrap; background:var(--fa-surface-2); }
.ap-table td { padding:12px 16px; border-bottom:1px solid var(--fa-border); vertical-align:middle; }
.ap-table tbody tr { transition:background-color .18s ease; }
.ap-table tbody tr:hover { background:var(--fa-surface-2); }
.ap-table tbody tr:last-child td { border-bottom:none; }
.ap-input { height:38px; border:1px solid var(--fa-border); border-radius:10px; padding:0 12px; font-size:14px; background:var(--fa-surface); color:var(--fa-text); }
.ap-input:focus { outline:none; border-color:var(--fa-accent); box-shadow:0 0 0 3px var(--fa-accent-soft); }
select.ap-input { padding-right:32px; }
textarea.ap-input { height:auto; padding:8px 12px; }
.ap-act { font-size:13px; font-weight:500; padding:4px 8px; border-radius:8px; color:var(--fa-muted); transition:background-color .15s ease, color .15s ease; }
.ap-act:hover { background:var(--fa-neutral-soft); color:var(--fa-text); }
.ap-act.is-danger:hover { background:var(--fa-danger-soft); color:var(--fa-danger); }
.ap-act.is-ok:hover { background:var(--fa-ok-soft); color:var(--fa-ok); }
.ap-page { min-width:36px; height:36px; padding:0 10px; border-radius:10px; font-size:13px; display:inline-flex; align-items:center; justify-content:center; color:var(--fa-muted); }
.ap-page:hover { background:var(--fa-neutral-soft); color:var(--fa-text); }
.ap-page[aria-current="page"] { background:var(--fa-accent); color:#fff; }
.ap-page.is-disabled { opacity:.4; pointer-events:none; }
`;

const STATES = [
    ['all', 'Todos los estados'], ['sin_cerrar', 'Sin cerrar (ya pasaron)'], ['pendiente', 'Pendientes'], ['confirmada', 'Confirmadas'],
    ['reprogramada', 'Reprogramadas'], ['realizada', 'Realizadas'], ['no_asistio', 'No asistió'], ['cancelada', 'Canceladas'],
];

export default function Index({ appointments, professionals, services, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [dialog, setDialog] = useState(null); // { type: 'create' | 'reschedule' | 'cancel' | 'history', appt }
    const current = { estado: filters.estado || 'all', profesional_id: filters.profesional_id || 'all', fecha: filters.fecha || '' };
    const hasFilters = search || current.estado !== 'all' || current.profesional_id !== 'all' || current.fecha;

    const apply = (changes) => router.get(route('admin.appointments.index'), { search, ...current, ...changes }, { preserveState: true, preserveScroll: true, replace: true });
    const close = (a, estado) => router.post(route('admin.appointments.status', a.id), { estado }, { preserveScroll: true });

    const rows = appointments.data ?? [];
    const { from, to, total } = appointments;

    return (
        <AdminLayout currentRoute="admin.appointments.index">
            <Head title="Citas" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS + PAGE_CSS }} />

            <div className="fd-page mx-auto w-full max-w-7xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title="Citas"
                    subtitle={total ? `${total} ${total === 1 ? 'cita' : 'citas'}${hasFilters ? ' con los filtros actuales' : ''}` : 'Agenda, reprograma y cierra las citas de tu equipo.'}
                    actions={<>
                        <Link href={route('admin.appointments.calendar')} className="fd-btn fd-btn-secondary">Ver calendario</Link>
                        <button type="button" onClick={() => setDialog({ type: 'create' })} className="fd-btn fd-btn-primary fd-cta"><PlusIcon className="h-4 w-4" /> Agendar cita</button>
                    </>}
                />

                <section className="fd-panel mb-5 flex flex-wrap items-center gap-2 p-3" aria-label="Filtros">
                    <form onSubmit={(e) => { e.preventDefault(); apply({ search }); }} className="relative min-w-[200px] flex-1">
                        <Svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>
                        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por código, cliente o correo" aria-label="Buscar"
                            className="ap-input w-full" style={{ paddingLeft: 36, color: 'var(--fa-text)' }} />
                    </form>
                    <select aria-label="Estado" value={current.estado} onChange={(e) => apply({ estado: e.target.value })} className="ap-input">
                        {STATES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                    <select aria-label="Consultor" value={current.profesional_id} onChange={(e) => apply({ profesional_id: e.target.value })} className="ap-input">
                        <option value="all">Todos los consultores</option>
                        {professionals.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                    </select>
                    <input type="date" aria-label="Fecha" value={current.fecha} onChange={(e) => apply({ fecha: e.target.value })} className="ap-input" />
                    {hasFilters && (
                        <button type="button" className="fd-link px-2" onClick={() => { setSearch(''); router.get(route('admin.appointments.index'), {}, { preserveScroll: true }); }}>
                            Limpiar filtros
                        </button>
                    )}
                </section>

                <section className="fd-panel overflow-hidden">
                    {rows.length ? (
                        <div className="overflow-x-auto">
                            <table className="ap-table">
                                <caption className="sr-only">Citas</caption>
                                <thead>
                                    <tr>
                                        <th scope="col">Fecha</th>
                                        <th scope="col">Servicio</th>
                                        <th scope="col">Cliente</th>
                                        <th scope="col">Consultor</th>
                                        <th scope="col">Estado</th>
                                        <th scope="col" className="text-right"><span className="sr-only">Acciones</span></th>
                                    </tr>
                                </thead>
                                <tbody className="fd-cascade">
                                    {rows.map((a) => {
                                        const date = a.fecha.slice(0, 10);
                                        const open = OPEN.includes(a.estado);
                                        const happened = date <= todayKey();
                                        return (
                                            <tr key={a.id}>
                                                <td className="whitespace-nowrap">
                                                    <p className="font-medium">{shortDate(date)}</p>
                                                    <p className="fd-num text-xs" style={{ color: 'var(--fa-faint)' }}>{hhmm(a.hora_inicio)}–{hhmm(a.hora_fin)}</p>
                                                </td>
                                                <td>
                                                    <p className="font-medium">{a.service?.nombre}</p>
                                                    <p className="font-mono text-[11px]" style={{ color: 'var(--fa-faint)' }}>{a.codigo_reserva}</p>
                                                </td>
                                                <td>
                                                    <p>{a.client?.nombre}</p>
                                                    <p className="text-xs" style={{ color: 'var(--fa-muted)' }}>{a.client?.email}</p>
                                                </td>
                                                <td>
                                                    {a.professional ? (
                                                        <Link href={route('admin.professionals.show', a.professional.id)} className="hover:underline" style={{ textUnderlineOffset: 3 }}>{a.professional.nombre}</Link>
                                                    ) : '—'}
                                                </td>
                                                <td>{open && date < todayKey() ? <Pill tone="warn">Sin cerrar</Pill> : <StatusPill estado={a.estado} />}</td>
                                                <td className="whitespace-nowrap text-right">
                                                    {open && happened && <>
                                                        <button type="button" className="ap-act is-ok" onClick={() => close(a, 'realizada')}>Realizada</button>
                                                        <button type="button" className="ap-act" onClick={() => close(a, 'no_asistio')}>No asistió</button>
                                                    </>}
                                                    {open && !happened && <>
                                                        <button type="button" className="ap-act" onClick={() => setDialog({ type: 'reschedule', appt: a })}>Reprogramar</button>
                                                        <button type="button" className="ap-act is-danger" onClick={() => setDialog({ type: 'cancel', appt: a })}>Cancelar</button>
                                                    </>}
                                                    <button type="button" className="ap-act" onClick={() => setDialog({ type: 'history', appt: a })}>Historial</button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <EmptyState
                            title={hasFilters ? 'Ninguna cita coincide con los filtros' : 'Aún no hay citas'}
                            text={hasFilters ? 'Prueba con otro estado, consultor o fecha.' : 'Las reservas de tus clientes aparecerán aquí.'}
                        />
                    )}
                </section>

                {appointments.last_page > 1 && (
                    <nav className="mt-4 flex flex-wrap items-center justify-between gap-3" aria-label="Paginación">
                        <p className="text-sm" style={{ color: 'var(--fa-muted)' }}>Mostrando {from}–{to} de {total}</p>
                        <div className="flex flex-wrap gap-1">
                            {appointments.links.map((l, i) => (
                                <Link key={i} href={l.url ?? '#'} preserveScroll preserveState
                                    className={`ap-page ${l.url ? '' : 'is-disabled'}`} aria-current={l.active ? 'page' : undefined}
                                    dangerouslySetInnerHTML={{ __html: l.label.replace('&laquo; Previous', '‹').replace('Next &raquo;', '›').replace('pagination.previous', '‹').replace('pagination.next', '›') }} />
                            ))}
                        </div>
                    </nav>
                )}
            </div>

            {dialog?.type === 'create' && <CreateDialog professionals={professionals} services={services} onClose={() => setDialog(null)} />}
            {dialog?.type === 'reschedule' && <RescheduleDialog appt={dialog.appt} onClose={() => setDialog(null)} />}
            {dialog?.type === 'cancel' && <CancelDialog appt={dialog.appt} onClose={() => setDialog(null)} />}
            {dialog?.type === 'history' && <HistoryDialog appt={dialog.appt} onClose={() => setDialog(null)} />}
        </AdminLayout>
    );
}

function Dialog({ title, subtitle, onClose, children, wide = false }) {
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.45)' }} onClick={onClose}>
            <div role="dialog" aria-modal="true" aria-labelledby="ap-dialog-title" onClick={(e) => e.stopPropagation()}
                className={`fd-panel w-full ${wide ? 'max-w-2xl' : 'max-w-md'} max-h-[90dvh] overflow-y-auto p-6`}>
                <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                        <h2 id="ap-dialog-title" className="text-base font-semibold">{title}</h2>
                        {subtitle && <p className="mt-1 text-sm" style={{ color: 'var(--fa-muted)' }}>{subtitle}</p>}
                    </div>
                    <button type="button" onClick={onClose} className="ap-act" aria-label="Cerrar">✕</button>
                </div>
                {children}
            </div>
        </div>
    );
}

function Field({ label, error, children, className = '' }) {
    return (
        <label className={`block ${className}`}>
            <span className="mb-1.5 block text-sm font-medium">{label}</span>
            {children}
            {error && <span className="mt-1 block text-xs" style={{ color: 'var(--fa-danger)' }}>{error}</span>}
        </label>
    );
}

function Actions({ onClose, submitLabel, processing, danger = false }) {
    return (
        <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="fd-btn fd-btn-secondary">Volver</button>
            <button type="submit" disabled={processing} className={danger ? 'fd-btn' : 'fd-btn fd-btn-primary'} style={danger ? { background: 'var(--fa-danger)', color: '#fff' } : undefined}>
                {processing ? 'Guardando…' : submitLabel}
            </button>
        </div>
    );
}

function CreateDialog({ professionals, services, onClose }) {
    const form = useForm({
        servicio_id: services[0]?.id || '', profesional_id: professionals[0]?.id || '',
        fecha: todayKey(), hora_inicio: '', modalidad: services[0]?.modalidad === 'presencial' ? 'presencial' : 'virtual',
        cliente_nombre: '', cliente_email: '', cliente_telefono: '',
    });
    const { data, setData, errors } = form;
    const submit = (e) => { e.preventDefault(); form.post(route('admin.appointments.store'), { preserveScroll: true, onSuccess: onClose }); };

    return (
        <Dialog title="Agendar cita" subtitle="Para reservas que llegan por teléfono o en persona." onClose={onClose} wide>
            <form onSubmit={submit}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field label="Servicio" error={errors.servicio_id}>
                        <select className="ap-input w-full" value={data.servicio_id} onChange={(e) => setData('servicio_id', e.target.value)} required>
                            {services.map((s) => <option key={s.id} value={s.id}>{s.nombre} · {s.duracion_minutos} min</option>)}
                        </select>
                    </Field>
                    <Field label="Consultor" error={errors.profesional_id}>
                        <select className="ap-input w-full" value={data.profesional_id} onChange={(e) => setData('profesional_id', e.target.value)} required>
                            {professionals.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                        </select>
                    </Field>
                    <Field label="Fecha" error={errors.fecha}>
                        <input type="date" min={todayKey()} className="ap-input w-full" value={data.fecha} onChange={(e) => setData('fecha', e.target.value)} required />
                    </Field>
                    <Field label="Hora de inicio" error={errors.hora_inicio}>
                        <input type="time" step="900" className="ap-input w-full" value={data.hora_inicio} onChange={(e) => setData('hora_inicio', e.target.value)} required />
                    </Field>
                    <Field label="Modalidad" error={errors.modalidad}>
                        <select className="ap-input w-full" value={data.modalidad} onChange={(e) => setData('modalidad', e.target.value)}>
                            <option value="virtual">Virtual</option>
                            <option value="presencial">Presencial</option>
                        </select>
                    </Field>
                </div>
                <p className="mb-3 mt-6 text-xs font-semibold uppercase" style={{ color: 'var(--fa-faint)', letterSpacing: '.06em' }}>Cliente</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Field label="Nombre" error={errors.cliente_nombre}>
                        <input className="ap-input w-full" value={data.cliente_nombre} onChange={(e) => setData('cliente_nombre', e.target.value)} required />
                    </Field>
                    <Field label="Correo" error={errors.cliente_email}>
                        <input type="email" className="ap-input w-full" value={data.cliente_email} onChange={(e) => setData('cliente_email', e.target.value)} required />
                    </Field>
                    <Field label="Teléfono (opcional)" error={errors.cliente_telefono}>
                        <input type="tel" className="ap-input w-full" value={data.cliente_telefono} onChange={(e) => setData('cliente_telefono', e.target.value)} />
                    </Field>
                </div>
                <Actions onClose={onClose} submitLabel="Agendar cita" processing={form.processing} />
            </form>
        </Dialog>
    );
}

function RescheduleDialog({ appt, onClose }) {
    const form = useForm({ fecha: appt.fecha.slice(0, 10), hora_inicio: hhmm(appt.hora_inicio), motivo: '' });
    const { data, setData, errors } = form;
    const submit = (e) => { e.preventDefault(); form.post(route('admin.appointments.reschedule', appt.id), { preserveScroll: true, onSuccess: onClose }); };

    return (
        <Dialog title="Reprogramar cita" subtitle={`${appt.service?.nombre} · ${appt.client?.nombre}`} onClose={onClose}>
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Nueva fecha" error={errors.fecha}>
                        <input type="date" min={todayKey()} className="ap-input w-full" value={data.fecha} onChange={(e) => setData('fecha', e.target.value)} required />
                    </Field>
                    <Field label="Nueva hora" error={errors.hora_inicio}>
                        <input type="time" step="900" className="ap-input w-full" value={data.hora_inicio} onChange={(e) => setData('hora_inicio', e.target.value)} required />
                    </Field>
                </div>
                <Field label="Motivo (opcional)" error={errors.motivo}>
                    <input className="ap-input w-full" value={data.motivo} onChange={(e) => setData('motivo', e.target.value)} />
                </Field>
                <Actions onClose={onClose} submitLabel="Guardar cambios" processing={form.processing} />
            </form>
        </Dialog>
    );
}

function CancelDialog({ appt, onClose }) {
    const form = useForm({ motivo: '' });
    const submit = (e) => { e.preventDefault(); form.post(route('admin.appointments.cancel', appt.id), { preserveScroll: true, onSuccess: onClose }); };

    return (
        <Dialog title="¿Cancelar esta cita?" subtitle={`${appt.service?.nombre} con ${appt.client?.nombre}, ${shortDate(appt.fecha.slice(0, 10))} a las ${hhmm(appt.hora_inicio)}. El horario quedará libre.`} onClose={onClose}>
            <form onSubmit={submit}>
                <Field label="Motivo" error={form.errors.motivo}>
                    <textarea rows={3} required className="ap-input w-full" value={form.data.motivo} onChange={(e) => form.setData('motivo', e.target.value)}
                        placeholder="Queda en el historial de la cita." />
                </Field>
                <Actions onClose={onClose} submitLabel="Cancelar cita" processing={form.processing} danger />
            </form>
        </Dialog>
    );
}

function HistoryDialog({ appt, onClose }) {
    const items = appt.histories ?? [];
    return (
        <Dialog title="Historial de la cita" subtitle={appt.codigo_reserva} onClose={onClose}>
            {items.length ? (
                <ol className="relative space-y-4 border-l pl-5" style={{ borderColor: 'var(--fa-border)' }}>
                    {items.map((h) => (
                        <li key={h.id} className="relative">
                            <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full" style={{ background: 'var(--fa-accent)', boxShadow: '0 0 0 3px var(--fa-surface)' }} aria-hidden="true" />
                            <p className="text-sm font-medium">{capitalize(String(h.accion ?? '').replace(/_/g, ' '))}</p>
                            {h.descripcion && <p className="mt-0.5 text-sm" style={{ color: 'var(--fa-muted)' }}>{h.descripcion}</p>}
                            <p className="mt-1 text-xs" style={{ color: 'var(--fa-faint)' }}>
                                {new Date(h.created_at).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' })}{h.user?.nombre ? ` · ${h.user.nombre}` : ''}
                            </p>
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="py-6 text-center text-sm" style={{ color: 'var(--fa-muted)' }}>Esta cita aún no tiene cambios registrados.</p>
            )}
        </Dialog>
    );
}
