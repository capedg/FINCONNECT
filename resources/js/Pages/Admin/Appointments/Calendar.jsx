import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import esLocale from '@fullcalendar/core/locales/es';
import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DASH_CSS, PageHeader, StatusPill, capitalize, fmt } from '@/Components/Admin/DashboardKit';

// Un color fijo por consultor (en orden, nunca por rango), para reconocerlo en el calendario
const PALETTE = ['#2563EB', '#0D9488', '#D97706', '#7C3AED', '#E11D48', '#0284C7', '#65A30D', '#C2410C'];

const CAL_CSS = `
.fc-ap { --fc-border-color:var(--fa-border); --fc-page-bg-color:var(--fa-surface); --fc-neutral-bg-color:var(--fa-surface-2);
  --fc-today-bg-color:var(--fa-accent-soft); --fc-now-indicator-color:var(--fa-danger); --fc-list-event-hover-bg-color:var(--fa-surface-2);
  color:var(--fa-text); font-size:13px; position:relative; }
.fc-ap .fc-toolbar { flex-wrap:wrap; gap:10px; }
.fc-ap .fc-toolbar-title { font-size:16px; font-weight:600; text-transform:capitalize; }
.fc-ap .fc-button { background:var(--fa-surface); color:var(--fa-text); border:1px solid var(--fa-border); font-size:13px; font-weight:500; text-transform:capitalize; box-shadow:none !important; padding:6px 12px; }
.fc-ap .fc-button:hover { background:#3b82f6; color:#fff; border-color:#3b82f6; }
.fc-ap .fc-button-primary:not(:disabled).fc-button-active { background:var(--fa-accent); border-color:var(--fa-accent); color:#fff; }
.fc-ap .fc-button:disabled { opacity:.5; }
.fc-ap .fc-button:focus-visible { outline:2px solid var(--fa-accent); outline-offset:2px; }
.fc-ap .fc-col-header-cell-cushion, .fc-ap .fc-daygrid-day-number { color:var(--fa-muted); font-size:12px; text-transform:capitalize; }
.fc-ap .fc-timegrid-slot-label-cushion { color:var(--fa-faint); font-size:11px; font-variant-numeric:tabular-nums; }
.fc-ap .fc-event { border-radius:6px; cursor:pointer; border:none; padding:1px 4px; font-size:12px; }
.fc-ap .fc-daygrid-dot-event { background:transparent; color:var(--fa-text); }
.fc-ap .fc-daygrid-dot-event:hover { background:var(--fa-surface-2); }
.fc-ap .fc-list-day-cushion { background:var(--fa-surface-2); }
.fc-ap .fc-list-event:hover td { background:var(--fa-surface-2); }
.fc-ap .fc-list-empty { background:var(--fa-surface); color:var(--fa-muted); }
.fc-ap .fc-scrollgrid, .fc-ap .fc-list { border-radius:12px; overflow:hidden; }
.fc-ap .fc-event-time { font-variant-numeric:tabular-nums; font-weight:600; }
.ap-chip { display:inline-flex; align-items:center; gap:8px; height:32px; padding:0 12px; border-radius:999px; border:1px solid var(--fa-border); font-size:13px; color:var(--fa-muted); background:var(--fa-surface); transition:border-color .15s ease, color .15s ease, background-color .15s ease; }
.ap-chip:hover { color:var(--fa-text); border-color:var(--fa-faint); }
.ap-chip[aria-pressed="true"] { color:var(--fa-text); border-color:var(--fa-text); background:var(--fa-surface-2); }
.ap-chip:focus-visible { outline:2px solid var(--fa-accent); outline-offset:2px; }
`;

const to12h = (d) => fmt(d, { hour: 'numeric', minute: '2-digit' });

export default function Calendar({ professionals }) {
    const calRef = useRef(null);
    const [selected, setSelected] = useState('all');
    const [firstLoad, setFirstLoad] = useState(true);
    const [detail, setDetail] = useState(null);
    const colorOf = (id) => PALETTE[Math.max(0, professionals.findIndex((p) => p.id === id)) % PALETTE.length];

    const loadEvents = useCallback((info, success, failure) => {
        axios.get(route('admin.appointments.calendar'), {
            params: { start: info.startStr.slice(0, 10), end: info.endStr.slice(0, 10), profesional_id: selected },
            headers: { Accept: 'application/json' },
        })
            .then(({ data }) => success(data.map((e) => ({ ...e, backgroundColor: colorOf(e.extendedProps.professionalId), borderColor: colorOf(e.extendedProps.professionalId) }))))
            .catch(failure);
    }, [selected, professionals]);

    useEffect(() => { calRef.current?.getApi().refetchEvents(); }, [selected]);

    return (
        <AdminLayout currentRoute="admin.appointments.calendar">
            <Head title="Calendario" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS + CAL_CSS }} />

            <div className="fd-page mx-auto w-full max-w-7xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title="Calendario"
                    subtitle="Las citas de tu equipo por día, semana o en lista. Haz clic en una cita para ver sus detalles."
                    actions={<Link href={route('admin.appointments.index')} className="fd-btn fd-btn-secondary">Ver como lista</Link>}
                />

                <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar por consultor">
                    <button type="button" className="ap-chip" aria-pressed={selected === 'all'} onClick={() => setSelected('all')}>Todo el equipo</button>
                    {professionals.map((p) => (
                        <button key={p.id} type="button" className="ap-chip" aria-pressed={String(selected) === String(p.id)} onClick={() => setSelected(p.id)}>
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: colorOf(p.id) }} aria-hidden="true" />
                            {p.nombre}
                        </button>
                    ))}
                </div>

                <section className="fd-panel p-4 sm:p-5">
                    <div className="fc-ap" aria-busy={firstLoad}>
                        {firstLoad && (
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 grid grid-cols-7 gap-2 p-2" style={{ top: 96 }} aria-hidden="true">
                                {Array.from({ length: 21 }, (_, i) => <div key={i} className="fd-skel" style={{ height: 70, animationDelay: `${(i % 7) * 70}ms` }} />)}
                            </div>
                        )}
                        <FullCalendar
                            ref={calRef}
                            plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
                            locale={esLocale}
                            initialView="timeGridWeek"
                            headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,listWeek' }}
                            buttonText={{ listWeek: 'Agenda' }}
                            firstDay={1}
                            slotMinTime="06:00:00"
                            slotMaxTime="22:00:00"
                            scrollTime="07:00:00"
                            allDaySlot={false}
                            nowIndicator
                            height="auto"
                            dayMaxEvents={3}
                            slotLabelFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
                            eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
                            events={loadEvents}
                            loading={(isLoading) => { if (!isLoading) setFirstLoad(false); }}
                            eventClick={({ event }) => setDetail({ title: event.title, start: event.start, end: event.end, ...event.extendedProps })}
                            eventContent={(arg) => arg.view.type === 'timeGridWeek' ? (
                                <div className="overflow-hidden leading-tight">
                                    <p className="fc-event-time">{arg.timeText}</p>
                                    <p className="truncate font-medium">{arg.event.title}</p>
                                    <p className="truncate opacity-90">{arg.event.extendedProps.client}</p>
                                </div>
                            ) : undefined}
                        />
                    </div>
                </section>
            </div>

            {detail && <DetailDialog detail={detail} color={colorOf(detail.professionalId)} onClose={() => setDetail(null)} />}
        </AdminLayout>
    );
}

function DetailDialog({ detail: d, color, onClose }) {
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const rows = [
        ['Fecha', capitalize(fmt(d.start, { weekday: 'long', day: 'numeric', month: 'long' }))],
        ['Hora', `${to12h(d.start)} – ${to12h(d.end)}`],
        ['Cliente', [d.client, d.clientEmail, d.clientPhone].filter(Boolean).join(' · ')],
        ['Modalidad', d.modalidad === 'virtual' ? 'Virtual' : 'Presencial'],
        ...(d.location ? [[d.modalidad === 'virtual' ? 'Enlace' : 'Lugar', d.location]] : []),
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.45)' }} onClick={onClose}>
            <div role="dialog" aria-modal="true" aria-labelledby="cal-detail-title" className="fd-panel w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
                <div className="h-1.5" style={{ background: color }} />
                <div className="p-6">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 id="cal-detail-title" className="text-base font-semibold">{d.title}</h2>
                            <p className="mt-0.5 text-sm" style={{ color: 'var(--fa-muted)' }}>con {d.professional} · <span className="font-mono text-xs">{d.code}</span></p>
                        </div>
                        <StatusPill estado={d.estado} />
                    </div>
                    <dl className="mt-5 space-y-3 text-sm">
                        {rows.map(([label, value]) => (
                            <div key={label} className="flex gap-4">
                                <dt className="w-20 flex-shrink-0" style={{ color: 'var(--fa-muted)' }}>{label}</dt>
                                <dd className="min-w-0 break-words font-medium">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="mt-6 flex flex-wrap justify-end gap-2">
                        <Link href={route('admin.professionals.show', d.professionalId)} className="fd-btn fd-btn-secondary">Ficha del consultor</Link>
                        <Link href={route('admin.appointments.index', { search: d.code })} className="fd-btn fd-btn-primary">Gestionar cita</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
