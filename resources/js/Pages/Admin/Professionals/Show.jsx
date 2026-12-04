import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    DASH_CSS, EmptyState, MetricStrip, PageHeader, Panel, Pill, StatusPill, STATUS_NOW, statusDetail,
    capitalize, fmt, groupByDay, hhmm, parseDate,
} from '@/Components/Admin/DashboardKit';
import AvailabilityCalendar from '@/Components/Availability/AvailabilityCalendar';

const CLOSABLE = ['pendiente', 'confirmada', 'reprogramada'];
const hours = (min) => {
    const h = min / 60;
    return Number.isInteger(h) ? `${h} h` : `${h.toFixed(1).replace('.', ',')} h`;
};
const shortDate = (ymd) => capitalize(fmt(parseDate(ymd), { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''));

export default function Show({ professional, summary, weekAppointments = [], history = [] }) {
    const initialTab = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '').get('tab') === 'disponibilidad' ? 'availability' : 'summary';
    const [tab, setTab] = useState(initialTab);
    const status = STATUS_NOW[summary.status] ?? STATUS_NOW.off;
    const occupancy = summary.openMinutes ? Math.min(100, Math.round((summary.bookedMinutes / summary.openMinutes) * 100)) : null;

    const switchTab = (next) => {
        setTab(next);
        const url = new URL(window.location.href);
        if (next === 'availability') url.searchParams.set('tab', 'disponibilidad');
        else url.searchParams.delete('tab');
        window.history.replaceState(window.history.state, '', url);
    };

    return (
        <AdminLayout currentRoute="admin.professionals.index">
            <Head title={professional.nombre} />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />

            <div className="fd-page mx-auto w-full max-w-7xl px-5 py-7 lg:px-10 lg:py-10">
                <nav aria-label="Ruta" className="mb-3 text-xs" style={{ color: 'var(--fa-muted)' }}>
                    <Link href={route('dashboard')} className="fd-link" style={{ color: 'inherit' }}>Dashboard</Link>
                    <span aria-hidden="true"> / </span>
                    <Link href={route('admin.professionals.index')} className="fd-link" style={{ color: 'inherit' }}>Equipo</Link>
                    <span aria-hidden="true"> / </span>
                    <span style={{ color: 'var(--fa-text)' }}>{professional.nombre}</span>
                </nav>

                <PageHeader
                    title={
                        <span className="flex flex-wrap items-center gap-3">
                            <span className="flex h-11 w-11 items-center justify-center rounded-full text-base font-semibold"
                                style={{ background: 'var(--fa-accent-soft)', color: 'var(--fa-accent-text)' }} aria-hidden="true">
                                {professional.nombre.charAt(0)}
                            </span>
                            {professional.nombre}
                            <Pill tone={status.tone} live={summary.status === 'in_session'}>{status.label}</Pill>
                            {!professional.is_active && <Pill tone="neutral">Inactivo</Pill>}
                        </span>
                    }
                    subtitle={[professional.especialidad, professional.email, professional.telefono].filter(Boolean).join(' · ')}
                    actions={<Link href={route('admin.professionals.edit', professional.id)} className="fd-btn fd-btn-secondary">Editar perfil</Link>}
                />

                <div className="fd-seg mb-6" role="tablist" aria-label="Secciones de la ficha">
                    <button type="button" role="tab" aria-selected={tab === 'summary'} aria-pressed={tab === 'summary'} onClick={() => switchTab('summary')}>Resumen</button>
                    <button type="button" role="tab" aria-selected={tab === 'availability'} aria-pressed={tab === 'availability'} onClick={() => switchTab('availability')}>Disponibilidad</button>
                </div>

                {tab === 'availability' ? (
                    <section className="fd-panel p-4 sm:p-5">
                        <AvailabilityCalendar professionalId={professional.id} />
                    </section>
                ) : (
                    <>
                        <MetricStrip
                            items={[
                                { label: 'Citas este mes', value: summary.monthCount, emphasis: true },
                                { label: 'Asistencia del mes', value: summary.attendance ?? null, suffix: '%' },
                                { label: 'Ocupación esta semana', value: occupancy, suffix: '%' },
                                { label: 'Citas sin cerrar', value: summary.unclosed, tone: summary.unclosed ? 'var(--fa-warn)' : undefined },
                            ]}
                        />

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                            <WeekPanel className="lg:col-span-3" appointments={weekAppointments} />
                            <div className="fd-stack flex flex-col gap-6 lg:col-span-2">
                                <NowPanel summary={summary} status={status} onOpenAvailability={() => switchTab('availability')} />
                                {professional.services?.length > 0 && (
                                    <Panel title="Servicios que atiende">
                                        <div className="flex flex-wrap gap-2 px-5 py-4">
                                            {professional.services.map((s) => <Pill key={s.id} tone="neutral">{s.nombre}</Pill>)}
                                        </div>
                                    </Panel>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-6">
                            <HistoryPanel appointments={history} professionalId={professional.id} />
                        </div>
                    </>
                )}
            </div>
        </AdminLayout>
    );
}

function NowPanel({ summary, status, onOpenAvailability }) {
    return (
        <Panel title="Ahora">
            <div className="space-y-4 px-5 py-4">
                <div>
                    <Pill tone={status.tone} live={summary.status === 'in_session'}>{status.label}</Pill>
                    <p className="mt-2 text-sm" style={{ color: 'var(--fa-muted)' }}>{statusDetail(summary)}</p>
                </div>
                <dl className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <dt className="text-xs" style={{ color: 'var(--fa-muted)' }}>Horas abiertas</dt>
                        <dd className="fd-num mt-0.5 font-semibold">{summary.openMinutes ? hours(summary.openMinutes) : '—'}</dd>
                    </div>
                    <div>
                        <dt className="text-xs" style={{ color: 'var(--fa-muted)' }}>Horas reservadas</dt>
                        <dd className="fd-num mt-0.5 font-semibold">{hours(summary.bookedMinutes)}</dd>
                    </div>
                </dl>
                {summary.openMinutes === 0 && (
                    <button type="button" onClick={onOpenAvailability} className="fd-btn fd-btn-primary w-full justify-center">Abrir su horario</button>
                )}
            </div>
        </Panel>
    );
}

function WeekPanel({ appointments, className }) {
    const days = groupByDay(appointments);
    const todayKey = new Date().toLocaleDateString('en-CA');
    return (
        <Panel className={className} title="Su semana"
            action={<span className="text-xs" style={{ color: 'var(--fa-muted)' }}>{appointments.length} {appointments.length === 1 ? 'cita' : 'citas'}</span>}>
            {days.length ? (
                <div className="fd-cascade px-5 pb-3">
                    {days.map(([day, items]) => (
                        <div key={day} className="pt-4">
                            <p className="mb-1 text-xs font-semibold" style={{ color: 'var(--fa-teal)' }}>{day}</p>
                            {items.map((a) => (
                                <div key={a.id} className="flex items-center gap-3 py-1.5">
                                    <span className="fd-num w-24 flex-shrink-0 text-xs font-medium" style={{ color: 'var(--fa-muted)' }}>{hhmm(a.hora_inicio)}–{hhmm(a.hora_fin)}</span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">{a.service?.nombre}</p>
                                        <p className="truncate text-xs" style={{ color: 'var(--fa-faint)' }}>{a.client?.nombre} · {a.modalidad === 'virtual' ? 'Virtual' : 'Presencial'}</p>
                                    </div>
                                    {CLOSABLE.includes(a.estado) && a.fecha.slice(0, 10) < todayKey
                                        ? <Pill tone="warn">Sin cerrar</Pill>
                                        : <StatusPill estado={a.estado} />}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            ) : (
                <EmptyState title="Sin citas esta semana" text="Las reservas de este consultor aparecerán aquí." />
            )}
        </Panel>
    );
}

// Historial: el admin puede corregir el estado como excepción; cerrarlas es tarea del consultor
function HistoryPanel({ appointments, professionalId }) {
    const [busyId, setBusyId] = useState(null);
    const [editing, setEditing] = useState(null);
    const close = (a, estado) => {
        setBusyId(a.id);
        router.post(route('admin.appointments.status', a.id), { estado }, {
            preserveScroll: true,
            onFinish: () => { setBusyId(null); setEditing(null); },
        });
    };

    return (
        <Panel title="Historial" action={<Link href={route('admin.appointments.index', { profesional_id: professionalId })} className="fd-link">Ver todas sus citas</Link>}>
            {appointments.length ? (
                <div className="fd-rows">
                    {appointments.map((a) => {
                        const unclosed = CLOSABLE.includes(a.estado);
                        return (
                            <div key={a.id} className="fd-row flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                                <div className="w-28 flex-shrink-0">
                                    <p className="text-xs font-semibold">{shortDate(a.fecha)}</p>
                                    <p className="fd-num text-xs" style={{ color: 'var(--fa-faint)' }}>{hhmm(a.hora_inicio)}</p>
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium">{a.service?.nombre}</p>
                                    <p className="truncate text-xs" style={{ color: 'var(--fa-muted)' }}>{a.client?.nombre}</p>
                                </div>
                                {unclosed && editing === a.id ? (
                                    <div className="flex flex-shrink-0 items-center gap-2">
                                        <button type="button" disabled={busyId === a.id} onClick={() => close(a, 'realizada')}
                                            className="fd-btn fd-btn-secondary" style={{ height: 30, padding: '0 10px', fontSize: 12 }}>Realizada</button>
                                        <button type="button" disabled={busyId === a.id} onClick={() => close(a, 'no_asistio')}
                                            className="fd-btn fd-btn-secondary" style={{ height: 30, padding: '0 10px', fontSize: 12 }}>No asistió</button>
                                        <button type="button" onClick={() => setEditing(null)} className="fd-link">Cancelar</button>
                                    </div>
                                ) : unclosed ? (
                                    <div className="flex flex-shrink-0 items-center gap-3">
                                        <Pill tone="warn">Sin cerrar</Pill>
                                        <button type="button" onClick={() => setEditing(a.id)} className="fd-link">Corregir estado</button>
                                    </div>
                                ) : (
                                    <StatusPill estado={a.estado} />
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <EmptyState title="Aún no hay historial" text="Las citas pasadas de este consultor aparecerán aquí." />
            )}
        </Panel>
    );
}
