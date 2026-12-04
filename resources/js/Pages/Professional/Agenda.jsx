import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { DASH_CSS, EmptyState, MetricStrip, PageHeader, Panel, Pill, PinIcon, StatusPill, VideoIcon, BookingLinkPanel, capitalize, fmt, groupByDay, hhmm, parseDate } from '@/Components/Admin/DashboardKit';

const CLOSABLE = ['pendiente', 'confirmada', 'reprogramada'];
const isHttpUrl = (v) => /^https?:\/\//i.test(v ?? '');
const minutes = (t) => { const [h, m] = (t ?? '0:0').split(':').map(Number); return h * 60 + m; };

const hours = (min) => {
    const h = min / 60;
    return Number.isInteger(h) ? `${h} h` : `${h.toFixed(1).replace('.', ',')} h`;
};

// Ocupación de la semana: horas abiertas por día (barra) y citas reservadas
function WeekPanel({ week }) {
    const todayKey = new Date().toLocaleDateString('en-CA');
    const maxOpen = Math.max(...week.map((d) => d.openMinutes), 1);
    const totalOpen = week.reduce((sum, d) => sum + d.openMinutes, 0);
    const totalBooked = week.reduce((sum, d) => sum + d.booked, 0);

    return (
        <Panel title="Tu semana" action={<span className="text-xs" style={{ color: 'var(--fa-muted)' }}>{hours(totalOpen)} abiertas · {totalBooked} {totalBooked === 1 ? 'cita' : 'citas'}</span>}>
            {totalOpen === 0 ? (
                <EmptyState
                    title="No tienes horas abiertas esta semana"
                    text="Los clientes no pueden reservar contigo hasta que abras franjas."
                    action={<Link href={route('professional.availability')} className="fd-link">Abrir disponibilidad</Link>}
                />
            ) : (
                <div className="grid grid-cols-7 gap-2 px-5 py-5">
                    {week.map((d) => {
                        const isToday = d.date === todayKey;
                        const pct = Math.round((d.openMinutes / maxOpen) * 100);
                        return (
                            <div key={d.date} className="flex flex-col items-center gap-2 text-center"
                                title={d.blocked ? 'Bloqueado todo el día' : `${hours(d.openMinutes)} abiertas · ${d.booked} ${d.booked === 1 ? 'cita' : 'citas'}`}>
                                <span className="text-[11px] font-semibold uppercase" style={{ color: isToday ? 'var(--fa-accent-text)' : 'var(--fa-faint)', letterSpacing: '.04em' }}>
                                    {fmt(parseDate(d.date), { weekday: 'short' }).replace('.', '').slice(0, 3)}
                                </span>
                                <div className="relative flex h-20 w-full max-w-[34px] items-end overflow-hidden rounded-lg" style={{ background: 'var(--fa-neutral-soft)' }}>
                                    <div className="fd-week-bar w-full rounded-lg" style={{
                                        height: d.blocked ? '100%' : `${pct}%`,
                                        background: d.blocked ? 'var(--fa-danger-soft)' : isToday ? 'var(--fa-accent)' : 'color-mix(in srgb, var(--fa-accent) 45%, transparent)',
                                    }} />
                                    {d.booked > 0 && (
                                        <span className="fd-num absolute inset-x-0 top-1 text-[11px] font-semibold" style={{ color: 'var(--fa-text)' }}>{d.booked}</span>
                                    )}
                                </div>
                                <span className="fd-num text-xs" style={{ color: isToday ? 'var(--fa-text)' : 'var(--fa-muted)', fontWeight: isToday ? 600 : 400 }}>
                                    {d.blocked ? 'Bloq.' : d.openMinutes ? hours(d.openMinutes) : '—'}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </Panel>
    );
}

// Últimas citas pasadas o cerradas
function RecentPanel({ appointments, onClose, busyId }) {
    const pending = appointments.filter((a) => CLOSABLE.includes(a.estado)).length;
    return (
        <Panel title="Actividad reciente"
            action={pending > 0 && <span className="text-xs font-medium" style={{ color: 'var(--fa-warn)' }}>{pending} sin cerrar</span>}>
            {appointments.length ? (
                <div className="fd-rows">
                    {appointments.map((a) => (
                        <div key={a.id} className="fd-row flex items-center gap-4 px-5 py-3">
                            <div className="w-16 flex-shrink-0">
                                <p className="text-xs font-semibold">{capitalize(fmt(parseDate(a.fecha), { day: 'numeric', month: 'short' }).replace('.', ''))}</p>
                                <p className="fd-num text-xs" style={{ color: 'var(--fa-faint)' }}>{hhmm(a.hora_inicio)}</p>
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium">{a.service?.nombre}</p>
                                <p className="truncate text-xs" style={{ color: 'var(--fa-muted)' }}>{a.client?.nombre}</p>
                            </div>
                            {CLOSABLE.includes(a.estado) ? (
                                <div className="flex flex-shrink-0 flex-wrap items-center justify-end gap-2">
                                    <Pill tone="warn">Sin cerrar</Pill>
                                    <button type="button" disabled={busyId === a.id} onClick={() => onClose(a, 'realizada')}
                                        className="fd-btn fd-btn-secondary" style={{ height: 30, padding: '0 10px', fontSize: 12 }}>Realizada</button>
                                    <button type="button" disabled={busyId === a.id} onClick={() => onClose(a, 'no_asistio')}
                                        className="fd-btn fd-btn-secondary" style={{ height: 30, padding: '0 10px', fontSize: 12 }}>No asistió</button>
                                </div>
                            ) : (
                                <StatusPill estado={a.estado} />
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <EmptyState title="Aún no hay actividad" text="Aquí verás las citas que ya atendiste." />
            )}
        </Panel>
    );
}

function useNowMinutes() {
    const read = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
    const [now, setNow] = useState(read);
    useEffect(() => {
        const t = setInterval(() => setNow(read()), 60_000);
        return () => clearInterval(t);
    }, []);
    return now;
}

export default function Agenda({ professional, todayAppointments = [], upcomingAppointments = [], stats, week = [], recentAppointments = [], bookingUrl = null }) {
    const { auth } = usePage().props;
    const firstName = (professional?.nombre ?? auth?.user?.nombre ?? '').split(' ')[0];
    const today = capitalize(fmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' }));
    const now = useNowMinutes();
    const [busyId, setBusyId] = useState(null);

    // La cita en curso o la siguiente que aún no se ha cerrado
    const focus = todayAppointments.find((a) => CLOSABLE.includes(a.estado) && minutes(a.hora_fin) > now);
    const focusLabel = focus && minutes(focus.hora_inicio) <= now ? 'En curso' : 'Siguiente';

    const close = (appt, estado) => {
        setBusyId(appt.id);
        router.post(route('professional.appointments.status', appt.id), { estado }, {
            preserveScroll: true,
            onFinish: () => setBusyId(null),
        });
    };

    return (
        <AdminLayout currentRoute="professional.agenda">
            <Head title="Mi agenda" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />

            <div className="fd-page mx-auto w-full max-w-7xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title={firstName ? `Hola, ${firstName}` : 'Mi agenda'}
                    subtitle={professional?.especialidad ? `${today} · ${professional.especialidad}` : today}
                    actions={professional && (
                        <Link href={route('professional.availability')} className="fd-btn fd-btn-secondary">Mi disponibilidad</Link>
                    )}
                />

                {!professional ? (
                    <section className="fd-panel">
                        <EmptyState
                            title="Tu usuario aún no está vinculado a un perfil de consultor"
                            text={`Pide a tu administrador que te agregue en Profesionales con el correo ${auth?.user?.email ?? ''}.`}
                        />
                    </section>
                ) : (
                    <>
                        <MetricStrip
                            items={[
                                { label: 'Citas hoy', value: stats?.today, emphasis: true },
                                { label: 'Esta semana', value: stats?.week },
                                { label: 'Confirmadas por atender', value: stats?.confirmed },
                                { label: 'Realizadas este mes', value: stats?.doneThisMonth },
                            ]}
                        />

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                            <div className="fd-stack flex flex-col gap-6 lg:col-span-3">
                            <Panel title="Tu día"
                                action={<span className="text-xs" style={{ color: 'var(--fa-muted)' }}>{todayAppointments.length} {todayAppointments.length === 1 ? 'cita' : 'citas'}</span>}>
                                {todayAppointments.length ? (
                                    <div className="fd-rows">
                                        {todayAppointments.map((a) => {
                                            const isFocus = focus?.id === a.id;
                                            const virtual = a.modalidad === 'virtual';
                                            const canClose = CLOSABLE.includes(a.estado);
                                            return (
                                                <div key={a.id} className="px-5 py-4" style={isFocus ? { background: 'var(--fa-accent-soft)' } : undefined}>
                                                    <div className="flex items-start gap-4">
                                                        <div className="w-16 flex-shrink-0">
                                                            <p className="fd-num text-sm font-semibold">{hhmm(a.hora_inicio)}</p>
                                                            <p className="fd-num text-xs" style={{ color: 'var(--fa-faint)' }}>{hhmm(a.hora_fin)}</p>
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <p className="text-sm font-medium">{a.service?.nombre}</p>
                                                                {isFocus && <Pill tone="info" live={focusLabel === 'En curso'}>{focusLabel}</Pill>}
                                                            </div>
                                                            <p className="mt-0.5 truncate text-xs" style={{ color: 'var(--fa-muted)' }}>
                                                                {a.client?.nombre}{a.client?.email ? ` · ${a.client.email}` : ''}
                                                            </p>
                                                            <p className="mt-1.5 flex items-center gap-1.5 text-xs" style={{ color: 'var(--fa-faint)' }}>
                                                                {virtual ? <VideoIcon className="h-3.5 w-3.5" /> : <PinIcon className="h-3.5 w-3.5" />}
                                                                {virtual ? 'Virtual' : 'Presencial'}
                                                                {!virtual && a.ubicacion_o_enlace && <span className="truncate">· {a.ubicacion_o_enlace}</span>}
                                                            </p>
                                                        </div>
                                                        <StatusPill estado={a.estado} />
                                                    </div>

                                                    {(canClose || (virtual && isHttpUrl(a.ubicacion_o_enlace))) && (
                                                        <div className="mt-3 flex flex-wrap items-center gap-2 pl-20">
                                                            {virtual && isHttpUrl(a.ubicacion_o_enlace) && canClose && (
                                                                <a href={a.ubicacion_o_enlace} target="_blank" rel="noreferrer noopener" className="fd-btn fd-btn-primary" style={{ height: 32, padding: '0 12px', fontSize: 13 }}>
                                                                    <VideoIcon className="h-3.5 w-3.5" /> Unirse
                                                                </a>
                                                            )}
                                                            {canClose && (
                                                                <>
                                                                    <button type="button" disabled={busyId === a.id} onClick={() => close(a, 'realizada')}
                                                                        className="fd-btn fd-btn-secondary" style={{ height: 32, padding: '0 12px', fontSize: 13 }}>
                                                                        Marcar realizada
                                                                    </button>
                                                                    <button type="button" disabled={busyId === a.id} onClick={() => close(a, 'no_asistio')}
                                                                        className="fd-btn fd-btn-secondary" style={{ height: 32, padding: '0 12px', fontSize: 13 }}>
                                                                        No asistió
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <EmptyState
                                        title="No tienes citas para hoy"
                                        text="Cuando un cliente reserve contigo, la cita aparecerá aquí."
                                        action={<Link href={route('professional.availability')} className="fd-link">Revisar tu disponibilidad</Link>}
                                    />
                                )}
                            </Panel>

                                <RecentPanel appointments={recentAppointments} onClose={close} busyId={busyId} />
                            </div>

                            <div className="fd-stack flex flex-col gap-6 lg:col-span-2">
                                {bookingUrl && <BookingLinkPanel url={bookingUrl} />}
                                <WeekPanel week={week} />
                            <Panel title="Próximas citas">
                                {upcomingAppointments.length ? (
                                    <div className="fd-cascade px-5 pb-3">
                                        {groupByDay(upcomingAppointments).map(([day, items]) => (
                                            <div key={day} className="pt-4">
                                                <p className="mb-1 text-xs font-semibold" style={{ color: 'var(--fa-teal)' }}>{day}</p>
                                                {items.map((a) => (
                                                    <div key={a.id} className="flex items-baseline gap-3 py-1.5">
                                                        <span className="fd-num w-11 flex-shrink-0 text-xs font-medium" style={{ color: 'var(--fa-muted)' }}>{hhmm(a.hora_inicio)}</span>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="truncate text-sm font-medium">{a.service?.nombre}</p>
                                                            <p className="truncate text-xs" style={{ color: 'var(--fa-faint)' }}>
                                                                {a.client?.nombre} · {a.modalidad === 'virtual' ? 'Virtual' : 'Presencial'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <EmptyState title="Sin citas próximas" text="Las reservas de los próximos días aparecerán aquí." />
                                )}
                            </Panel>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AdminLayout>
    );
}
