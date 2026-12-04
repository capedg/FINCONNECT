import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import {
    DASH_CSS, EmptyState, PageHeader, Panel, Pill, PinIcon, PlusIcon, StatusPill, VideoIcon, capitalize, fmt, hhmm, parseDate,
} from '@/Components/Admin/DashboardKit';

const OPEN = ['pendiente', 'confirmada', 'reprogramada'];
const isHttpUrl = (v) => /^https?:\/\//i.test(v ?? '');
const todayKey = () => new Date().toLocaleDateString('en-CA');
const longDate = (s) => capitalize(fmt(parseDate(s), { weekday: 'long', day: 'numeric', month: 'long' }));
const daysUntil = (s) => Math.round((parseDate(s) - parseDate(todayKey())) / 86_400_000);
const whenLabel = (s) => {
    const n = daysUntil(s);
    return n === 0 ? 'Hoy' : n === 1 ? 'Mañana' : `En ${n} días`;
};

export default function MyAppointments({ appointments = [], client }) {
    const { auth } = usePage().props;
    // La consultora de su cita más reciente: la más probable para volver a agendar
    const org = appointments[0]?.organization ?? auth?.organization;
    const [cancelling, setCancelling] = useState(null);
    const form = useForm({ motivo: '' });

    // Próximas: de hoy en adelante y aún abiertas (la más cercana primero). El resto es historial.
    const { upcoming, past } = useMemo(() => {
        const today = todayKey();
        const up = [], old = [];
        appointments.forEach((a) => (OPEN.includes(a.estado) && a.fecha.slice(0, 10) >= today ? up : old).push(a));
        up.sort((a, b) => (a.fecha + a.hora_inicio).localeCompare(b.fecha + b.hora_inicio));
        return { upcoming: up, past: old };
    }, [appointments]);
    const [next, ...later] = upcoming;

    const submitCancel = (e) => {
        e.preventDefault();
        form.post(route('client.appointments.cancel', cancelling.id), {
            preserveScroll: true,
            onSuccess: () => { setCancelling(null); form.reset(); },
        });
    };

    // Con una consultora conocida va directo a su portal; si no, a explorar el directorio
    const bookAction = org?.slug ? (
        <div className="flex flex-wrap gap-2">
            <Link href={route('client.explore')} className="fd-btn fd-btn-secondary">Explorar consultoras</Link>
            <a href={route('booking.show', org.slug)} className="fd-btn fd-btn-primary fd-cta">
                <PlusIcon className="h-4 w-4" /> Reservar con {org.nombre}
            </a>
        </div>
    ) : (
        <Link href={route('client.explore')} className="fd-btn fd-btn-primary fd-cta">
            <PlusIcon className="h-4 w-4" /> Buscar dónde agendar
        </Link>
    );

    return (
        <AdminLayout currentRoute="client.appointments">
            <Head title="Mis citas" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />

            <div className="fd-page mx-auto w-full max-w-5xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title={`Hola, ${(client?.nombre ?? auth?.user?.nombre ?? '').split(' ')[0]}`}
                    subtitle={upcoming.length ? `Tienes ${upcoming.length} ${upcoming.length === 1 ? 'cita próxima' : 'citas próximas'}.` : 'No tienes citas próximas.'}
                    actions={bookAction}
                />

                {next ? (
                    <NextAppointment appointment={next} onCancel={() => setCancelling(next)} />
                ) : (
                    <section className="fd-panel mb-6">
                        <EmptyState title={past.length ? 'No tienes citas próximas' : 'Aún no tienes citas'} text="Reserva una sesión y aparecerá aquí con todos sus detalles." action={bookAction} />
                    </section>
                )}

                {later.length > 0 && (
                    <Panel className="mb-6" title="Más adelante">
                        <div className="fd-rows">
                            {later.map((a) => (
                                <div key={a.id} className="fd-row flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                                    <div className="w-32 flex-shrink-0">
                                        <p className="text-sm font-semibold">{capitalize(fmt(parseDate(a.fecha), { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''))}</p>
                                        <p className="fd-num text-xs" style={{ color: 'var(--fa-faint)' }}>{hhmm(a.hora_inicio)}–{hhmm(a.hora_fin)}</p>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">{a.service?.nombre}</p>
                                        <p className="truncate text-xs" style={{ color: 'var(--fa-muted)' }}>{a.professional?.nombre} · {a.modalidad === 'virtual' ? 'Virtual' : 'Presencial'}</p>
                                    </div>
                                    <button type="button" onClick={() => setCancelling(a)} className="fd-link" style={{ color: 'var(--fa-danger)' }}>Cancelar</button>
                                </div>
                            ))}
                        </div>
                    </Panel>
                )}

                <Panel title="Historial" action={<span className="text-xs" style={{ color: 'var(--fa-muted)' }}>{past.length} {past.length === 1 ? 'cita' : 'citas'}</span>}>
                    {past.length ? (
                        <div className="fd-rows">
                            {past.map((a) => (
                                <div key={a.id} className="fd-row flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                                    <div className="w-32 flex-shrink-0">
                                        <p className="text-xs font-semibold">{capitalize(fmt(parseDate(a.fecha), { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, ''))}</p>
                                        <p className="font-mono text-[11px]" style={{ color: 'var(--fa-faint)' }}>{a.codigo_reserva}</p>
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">{a.service?.nombre}</p>
                                        <p className="truncate text-xs" style={{ color: 'var(--fa-muted)' }}>{a.professional?.nombre}</p>
                                    </div>
                                    {OPEN.includes(a.estado) ? <Pill tone="neutral">Pendiente de cierre</Pill> : <StatusPill estado={a.estado} />}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <EmptyState title="Sin historial" text="Tus citas pasadas aparecerán aquí." />
                    )}
                </Panel>
            </div>

            {cancelling && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.45)' }}
                    onClick={() => setCancelling(null)} onKeyDown={(e) => e.key === 'Escape' && setCancelling(null)}>
                    <form role="dialog" aria-modal="true" aria-labelledby="cancel-title" onSubmit={submitCancel}
                        className="fd-panel w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
                        <h2 id="cancel-title" className="text-base font-semibold">¿Cancelar tu cita?</h2>
                        <p className="mt-1 text-sm" style={{ color: 'var(--fa-muted)' }}>
                            {cancelling.service?.nombre} con {cancelling.professional?.nombre}, {longDate(cancelling.fecha)} a las {hhmm(cancelling.hora_inicio)}. El horario quedará libre para otra persona.
                        </p>
                        <label className="mt-4 block">
                            <span className="mb-1.5 block text-sm font-medium">Motivo (opcional)</span>
                            <textarea rows={3} maxLength={255} value={form.data.motivo} onChange={(e) => form.setData('motivo', e.target.value)}
                                className="w-full rounded-lg border px-3 py-2 text-sm" style={{ background: 'var(--fa-surface)', borderColor: 'var(--fa-border)', color: 'var(--fa-text)' }}
                                placeholder="Ayuda a tu consultor a entender el cambio." />
                        </label>
                        <div className="mt-5 flex justify-end gap-2">
                            <button type="button" autoFocus onClick={() => setCancelling(null)} className="fd-btn fd-btn-secondary">Mantener la cita</button>
                            <button type="submit" disabled={form.processing} className="fd-btn" style={{ background: 'var(--fa-danger)', color: '#fff' }}>
                                {form.processing ? 'Cancelando…' : 'Cancelar cita'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AdminLayout>
    );
}

// La cita más cercana, destacada con todo lo necesario para asistir
function NextAppointment({ appointment: a, onCancel }) {
    const virtual = a.modalidad === 'virtual';
    const link = isHttpUrl(a.ubicacion_o_enlace) ? a.ubicacion_o_enlace : null;
    return (
        <section className="fd-panel mb-6 overflow-hidden" aria-labelledby="next-title">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3" style={{ background: 'var(--fa-accent-soft)' }}>
                <p className="text-xs font-semibold" style={{ color: 'var(--fa-accent-text)' }}>Tu próxima cita · {whenLabel(a.fecha)}</p>
                <StatusPill estado={a.estado} />
            </div>
            <div className="px-5 py-5 sm:px-6">
                <h2 id="next-title" className="text-xl font-semibold tracking-tight">{a.service?.nombre}</h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--fa-muted)' }}>
                    con {a.professional?.nombre}{a.professional?.especialidad ? ` · ${a.professional.especialidad}` : ''}{a.organization?.nombre ? ` · ${a.organization.nombre}` : ''}
                </p>
                <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
                    <div>
                        <dt className="text-xs" style={{ color: 'var(--fa-muted)' }}>Fecha</dt>
                        <dd className="mt-0.5 font-medium">{longDate(a.fecha)}</dd>
                    </div>
                    <div>
                        <dt className="text-xs" style={{ color: 'var(--fa-muted)' }}>Hora</dt>
                        <dd className="fd-num mt-0.5 font-medium">{hhmm(a.hora_inicio)} – {hhmm(a.hora_fin)}</dd>
                    </div>
                    <div>
                        <dt className="text-xs" style={{ color: 'var(--fa-muted)' }}>Modalidad</dt>
                        <dd className="mt-0.5 flex items-center gap-1.5 font-medium">
                            {virtual ? <VideoIcon className="h-4 w-4" /> : <PinIcon className="h-4 w-4" />}
                            {virtual ? 'Videollamada' : 'Presencial'}
                        </dd>
                    </div>
                </dl>
                {!virtual && a.ubicacion_o_enlace && (
                    <p className="mt-4 text-sm"><span style={{ color: 'var(--fa-muted)' }}>Lugar: </span>{a.ubicacion_o_enlace}</p>
                )}
                <div className="mt-6 flex flex-wrap items-center gap-3 border-t pt-5" style={{ borderColor: 'var(--fa-border)' }}>
                    {virtual && link && (
                        <a href={link} target="_blank" rel="noreferrer noopener" className="fd-btn fd-btn-primary fd-cta">
                            <VideoIcon className="h-4 w-4" /> Entrar a la videollamada
                        </a>
                    )}
                    {virtual && !link && (
                        <p className="text-sm" style={{ color: 'var(--fa-muted)' }}>El enlace de la videollamada llegará a tu correo antes de la cita.</p>
                    )}
                    <span className="font-mono text-xs" style={{ color: 'var(--fa-faint)' }}>Código {a.codigo_reserva}</span>
                    <button type="button" onClick={onCancel} className="fd-link ml-auto" style={{ color: 'var(--fa-danger)' }}>Cancelar cita</button>
                </div>
            </div>
        </section>
    );
}
