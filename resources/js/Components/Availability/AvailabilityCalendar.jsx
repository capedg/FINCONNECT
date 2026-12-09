import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/timegrid';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import esLocale from '@fullcalendar/core/locales/es';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useCallback, useEffect, useRef, useState } from 'react';

// Calendario semanal de disponibilidad: arrastrar crea, mover/estirar edita, clic elimina.
// Las franjas "Disponible" se repiten cada semana; los bloqueos son de una fecha puntual.
const CAL_CSS = `
.fc-av { --fc-border-color:var(--fa-border); --fc-page-bg-color:var(--fa-surface); --fc-neutral-bg-color:var(--fa-surface-2);
  --fc-today-bg-color:var(--fa-accent-soft); --fc-now-indicator-color:var(--fa-danger); --fc-highlight-color:var(--fa-accent-soft);
  --fc-event-bg-color:var(--fa-accent); --fc-event-border-color:var(--fa-accent); --fc-event-text-color:#fff;
  --fc-list-event-hover-bg-color:var(--fa-surface-2); color:var(--fa-text); font-size:13px; }
.fc-av .fc-toolbar { flex-wrap:wrap; gap:10px; }
.fc-av .fc-toolbar-title { font-size:16px; font-weight:600; text-transform:capitalize; }
.fc-av .fc-button { background:var(--fa-surface); color:var(--fa-text); border:1px solid var(--fa-border); font-size:13px; font-weight:500; text-transform:capitalize; box-shadow:none !important; padding:6px 12px; }
.fc-av .fc-button:hover { background:#3b82f6; color:#fff; border-color:#3b82f6; box-shadow:0 6px 20px -4px rgba(59,130,246,.6) !important; }
.fc-av .fc-button-primary:not(:disabled).fc-button-active, .fc-av .fc-button-primary:not(:disabled):active { background:var(--fa-accent); border-color:var(--fa-accent); color:#fff; }
.fc-av .fc-button:disabled { opacity:.5; }
.fc-av .fc-button:focus-visible { outline:2px solid var(--fa-accent); outline-offset:2px; }
.fc-av .fc-col-header-cell-cushion { color:var(--fa-muted); font-weight:600; font-size:12px; text-transform:capitalize; padding:8px 4px; }
.fc-av .fc-timegrid-slot-label-cushion, .fc-av .fc-timegrid-axis-cushion { color:var(--fa-faint); font-size:11px; font-variant-numeric:tabular-nums; }
.fc-av .fc-timegrid-slot { height:2.2em; }
.fc-av .fc-timegrid-slot-minor { border-top-style:dotted; }
.fc-av .fc-event { border-radius:8px; cursor:pointer; padding:1px 3px; }
.fc-av .fc-event.av-slot { background:var(--fa-accent); border-color:var(--fa-accent); }
.fc-av .fc-event.av-block { background:var(--fa-danger-soft); border:1px dashed var(--fa-danger); }
.fc-av .fc-event.av-block .fc-event-main { color:var(--fa-danger); }
.fc-av .fc-event-time { font-weight:600; font-variant-numeric:tabular-nums; }
.fc-av .fc-daygrid-day-number { color:var(--fa-muted); font-size:12px; }
.fc-av .fc-scrollgrid { border-radius:12px; overflow:hidden; }
.av-swal-popup { border-radius:24px !important; background:var(--fa-surface) !important; color:var(--fa-text) !important; border:1px solid var(--fa-border); padding:1.75rem 1.5rem 1.5rem !important; }
.av-swal-title { color:var(--fa-text) !important; font-size:18px !important; font-weight:600 !important; }
.av-swal-html { color:var(--fa-muted) !important; font-size:14px !important; line-height:1.55 !important; }
.av-swal-html strong { color:var(--fa-text); font-variant-numeric:tabular-nums; }
.av-swal-actions { gap:8px; }
.av-swal-btn { border-radius:50px; padding:10px 22px; font-size:14px; font-weight:600; transition:filter .18s ease; }
.av-swal-btn:focus-visible { outline:2px solid var(--fa-accent); outline-offset:2px; }
.av-swal-btn:hover { filter:brightness(1.08); }
.av-swal-confirm { background:linear-gradient(135deg, #2563EB, #2DD4BF); color:#fff; }
.av-swal-danger { background:#dc2626; color:#fff; }
.av-swal-cancel { background:var(--fa-neutral-soft); color:var(--fa-text); }
.av-swal-note { font-size:13px; margin-bottom:6px; }
.av-swal-label { display:block; text-align:left; font-size:12px; font-weight:600; color:var(--fa-muted); margin:12px 0 4px; }
.av-swal-input { width:100% !important; margin:0 !important; border-radius:12px !important; background:var(--fa-surface-2) !important; color:var(--fa-text) !important; border:1px solid var(--fa-border) !important; font-size:14px !important; }
.fa-dark-vars .av-swal-input, [data-theme="dark"] .av-swal-input { color-scheme:dark; }
.av-swal-validation { background:var(--fa-danger-soft) !important; color:var(--fa-danger) !important; }
.av-swal-toast { background:#047857 !important; border-radius:14px !important; }
.av-swal-toast .swal2-title { color:#fff !important; font-size:14px !important; }
.av-swal-toast .swal2-icon.swal2-success { border-color:#fff !important; color:#fff !important; }
.av-swal-toast .swal2-icon.swal2-success [class^=swal2-success-line] { background:#fff !important; }
.av-swal-toast .swal2-timer-progress-bar { background:rgba(255,255,255,.55); }
`;

const hm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const DAY_NAMES = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];

const errorText = (err) => {
    const data = err?.response?.data;
    const first = data?.errors && Object.values(data.errors)[0]?.[0];
    return first || data?.message || 'No se pudo guardar el cambio. Inténtalo de nuevo.';
};

const longDate = (d) => new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
const localInput = (d) => `${ymd(d)}T${hm(d)}`;

// Los modales se montan dentro del panel para heredar sus tokens (--fa-*) de modo claro u oscuro
const swalTarget = () => document.querySelector('.fa-shell') ?? 'body';
const CLASSES = {
    popup: 'av-swal-popup',
    title: 'av-swal-title',
    htmlContainer: 'av-swal-html',
    confirmButton: 'av-swal-btn av-swal-confirm',
    denyButton: 'av-swal-btn av-swal-danger',
    cancelButton: 'av-swal-btn av-swal-cancel',
    actions: 'av-swal-actions',
    validationMessage: 'av-swal-validation',
};
const modal = (options) => Swal.fire({
    buttonsStyling: false,
    reverseButtons: true,
    target: swalTarget(),
    ...options,
    customClass: { ...CLASSES, ...options.customClass },
});
const toast = (title) => Swal.fire({
    toast: true, position: 'top-end', icon: 'success', title, timer: 2000, timerProgressBar: true, showConfirmButton: false,
    target: swalTarget(), customClass: { popup: 'av-swal-toast' },
});
const showError = (err) => modal({ icon: 'error', title: 'No se pudo guardar', text: errorText(err), confirmButtonText: 'Entendido' });

/**
 * Calendario de disponibilidad de un profesional (FullCalendar, vista semanal).
 *
 * Dos modos: "Horario semanal" crea franjas recurrentes (tabla disponibilidades) y "Bloquear fecha"
 * crea excepciones de un día (bloqueos_disponibilidad). Habla con /disponibilidad/* por JSON.
 *
 * @param {Object} props
 * @param {number|null} [props.professionalId]  Profesional a editar. Sin él, el backend usa el perfil
 *   del usuario (profesional o consultor independiente).
 */
export default function AvailabilityCalendar({ professionalId = null }) {
    const calRef = useRef(null);
    const [mode, setMode] = useState('slot');
    const [interval, setIntervalMin] = useState(60);
    // Esqueleto solo en la primera carga; después las recargas son rápidas y no tapan el calendario
    const [firstLoad, setFirstLoad] = useState(true);
    const params = professionalId ? { professional_id: professionalId } : {};

    const refetch = () => calRef.current?.getApi().refetchEvents();

    // Si el admin cambia de profesional, se recargan los eventos
    useEffect(() => { refetch(); }, [professionalId]);

    const loadEvents = useCallback((info, success, failure) => {
        axios.get(route('availability.calendar.events'), {
            params: { ...params, start: ymd(info.start), end: ymd(info.end) },
        })
            .then(({ data }) => success(data.map((e) => ({ ...e, classNames: [e.extendedProps.kind === 'block' ? 'av-block' : 'av-slot'] }))))
            .catch((err) => { showError(err); failure(err); });
    }, [professionalId]);

    const handleSelect = async (info) => {
        info.view.calendar.unselect();
        const isSlot = mode === 'slot';
        const when = info.allDay ? 'Todo el día' : `${hm(info.start)}–${hm(info.end)}`;

        const { isConfirmed } = await modal({
            icon: 'question',
            title: isSlot ? '¿Abrir esta franja?' : '¿Bloquear este horario?',
            html: isSlot
                ? `<strong>${when}</strong> todos los ${DAY_NAMES[info.start.getDay()]}<br><small>Turnos de ${interval} min</small>`
                : `<strong>${when}</strong> · ${longDate(info.start)}<br><small>No se aceptarán reservas en ese horario.</small>`,
            showCancelButton: true,
            confirmButtonText: isSlot ? 'Abrir franja' : 'Bloquear',
            cancelButtonText: 'Cancelar',
        });
        if (!isConfirmed) return;

        const request = isSlot
            ? axios.post(route('availability.calendar.slots.store'), {
                ...params, dia_semana: info.start.getDay(), hora_inicio: hm(info.start), hora_fin: hm(info.end), intervalo_minutos: interval,
            })
            : axios.post(route('availability.calendar.blocks.store'), {
                ...params, fecha: ymd(info.start), todo_el_dia: info.allDay,
                ...(info.allDay ? {} : { hora_inicio: hm(info.start), hora_fin: hm(info.end) }),
            });

        request
            .then(() => { toast(isSlot ? 'Franja agregada' : 'Bloqueo agregado'); refetch(); })
            .catch(showError);
    };

    // En modo semanal solo se crean franjas dentro de un mismo día y con hora
    const selectAllow = (info) => {
        if (mode === 'slot' && info.allDay) return false;
        if (mode === 'block' && ymd(info.start) < ymd(new Date())) return false;
        if (info.allDay) return info.end - info.start <= 86_400_000;
        return ymd(info.start) === ymd(new Date(info.end - 1));
    };

    const saveSlot = (recordId, start, end) =>
        axios.patch(route('availability.calendar.slots.update', recordId), {
            ...params, dia_semana: start.getDay(), hora_inicio: hm(start), hora_fin: hm(end),
        });

    const handleChange = (info) => {
        const { event } = info;
        if (ymd(event.start) !== ymd(new Date(event.end - 1))) { info.revert(); return; }

        saveSlot(event.extendedProps.recordId, event.start, event.end)
            .then(() => { toast('Franja actualizada'); refetch(); })
            .catch((err) => { info.revert(); showError(err); });
    };

    const editSlot = async (event) => {
        const { value } = await modal({
            title: 'Editar franja',
            html: `
                <p class="av-swal-note">El cambio se aplica a todas las semanas.</p>
                <label class="av-swal-label" for="av-start">Inicio</label>
                <input id="av-start" type="datetime-local" step="900" class="swal2-input av-swal-input" value="${localInput(event.start)}">
                <label class="av-swal-label" for="av-end">Fin</label>
                <input id="av-end" type="datetime-local" step="900" class="swal2-input av-swal-input" value="${localInput(event.end)}">`,
            showCancelButton: true,
            confirmButtonText: 'Guardar',
            cancelButtonText: 'Cancelar',
            focusConfirm: false,
            preConfirm: () => {
                const start = new Date(document.getElementById('av-start').value);
                const end = new Date(document.getElementById('av-end').value);
                if (isNaN(start) || isNaN(end)) return Swal.showValidationMessage('Completa inicio y fin.');
                if (end <= start) return Swal.showValidationMessage('El fin debe ser después del inicio.');
                if (ymd(start) !== ymd(end)) return Swal.showValidationMessage('Inicio y fin deben caer el mismo día.');
                return { start, end };
            },
        });
        if (!value) return;

        saveSlot(event.extendedProps.recordId, value.start, value.end)
            .then(() => { toast('Franja actualizada'); refetch(); })
            .catch(showError);
    };

    const deleteEvent = async (event) => {
        const isBlock = event.extendedProps.kind === 'block';
        const { isConfirmed } = await modal({
            icon: 'warning',
            title: isBlock ? '¿Quitar este bloqueo?' : '¿Quitar esta franja?',
            text: isBlock
                ? 'Esa fecha volverá a aceptar reservas.'
                : 'Dejarás de recibir reservas en ese horario todas las semanas. Las citas ya agendadas se mantienen.',
            showCancelButton: true,
            confirmButtonText: 'Sí, quitar',
            cancelButtonText: 'Cancelar',
            customClass: { confirmButton: 'av-swal-btn av-swal-danger' },
        });
        if (!isConfirmed) return;

        const name = isBlock ? 'availability.calendar.blocks.destroy' : 'availability.calendar.slots.destroy';
        axios.delete(route(name, event.extendedProps.recordId), { params })
            .then(() => { toast(isBlock ? 'Bloqueo eliminado' : 'Franja eliminada'); refetch(); })
            .catch(showError);
    };

    // Clic en un evento: Editar / Eliminar / Cerrar. Los bloqueos no se editan (se quitan y se crean de nuevo)
    const handleEventClick = async ({ event }) => {
        const isBlock = event.extendedProps.kind === 'block';
        const range = event.allDay ? 'Todo el día' : `${hm(event.start)}–${hm(event.end)}`;

        const result = await modal({
            titleText: isBlock ? event.title : 'Franja disponible',
            html: `<strong>${range}</strong><br><small>${isBlock ? longDate(event.start) : `Todos los ${DAY_NAMES[event.start.getDay()]}`}</small>`,
            showConfirmButton: !isBlock,
            showDenyButton: true,
            showCancelButton: true,
            confirmButtonText: 'Editar',
            denyButtonText: 'Eliminar',
            cancelButtonText: 'Cerrar',
        });

        if (result.isConfirmed) editSlot(event);
        else if (result.isDenied) deleteEvent(event);
    };

    return (
        <div>
            <style dangerouslySetInnerHTML={{ __html: CAL_CSS }} />

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="fd-seg" role="group" aria-label="Qué crear al arrastrar">
                    <button type="button" aria-pressed={mode === 'slot'} onClick={() => setMode('slot')}>Horario semanal</button>
                    <button type="button" aria-pressed={mode === 'block'} onClick={() => setMode('block')}>Bloquear fecha</button>
                </div>
                {mode === 'slot' ? (
                    <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--fa-muted)' }}>
                        Turnos de
                        <select value={interval} onChange={(e) => setIntervalMin(Number(e.target.value))}
                            className="rounded-lg border py-1 pl-2 pr-8 text-xs"
                            style={{ background: 'var(--fa-surface)', borderColor: 'var(--fa-border)', color: 'var(--fa-text)' }}>
                            {[15, 30, 45, 60, 90, 120].map((m) => <option key={m} value={m}>{m} min</option>)}
                        </select>
                    </label>
                ) : (
                    <p className="text-xs" style={{ color: 'var(--fa-muted)' }}>Arrastra sobre las horas o usa la fila «Todo el día».</p>
                )}
            </div>

            <p className="mb-3 text-xs" style={{ color: 'var(--fa-faint)' }}>
                {mode === 'slot'
                    ? 'Arrastra en el calendario para abrir una franja: se repite cada semana. Muévela o estírala para cambiarla; haz clic para quitarla.'
                    : 'Arrastra en un día para bloquear solo esa fecha (vacaciones, citas médicas…). Haz clic en un bloqueo para quitarlo.'}
            </p>

            <div className="fc-av relative" aria-busy={firstLoad}>
                {firstLoad && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 grid grid-cols-7 gap-2 pl-14 pr-1"
                        style={{ top: 96, background: 'color-mix(in srgb, var(--fa-surface) 70%, transparent)' }} aria-hidden="true">
                        {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                            <div key={d} className="flex flex-col gap-2 pt-16">
                                {d < 5 && <div className="fd-skel" style={{ height: 180 + (d % 3) * 40, animationDelay: `${d * 90}ms` }} />}
                                {d % 2 === 0 && d < 5 && <div className="fd-skel" style={{ height: 70, animationDelay: `${d * 90 + 120}ms` }} />}
                            </div>
                        ))}
                    </div>
                )}
                <FullCalendar
                    ref={calRef}
                    loading={(isLoading) => { if (!isLoading) setFirstLoad(false); }}
                    plugins={[timeGridPlugin, dayGridPlugin, interactionPlugin]}
                    locale={esLocale}
                    initialView="timeGridWeek"
                    headerToolbar={{ left: 'prev,next today', center: 'title', right: 'timeGridWeek,timeGridDay' }}
                    firstDay={1}
                    slotMinTime="06:00:00"
                    slotMaxTime="22:00:00"
                    slotDuration="00:30:00"
                    snapDuration="00:15:00"
                    scrollTime="07:00:00"
                    slotLabelFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
                    eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
                    allDaySlot={mode === 'block'}
                    allDayText="Todo el día"
                    nowIndicator
                    selectable
                    selectMirror
                    selectMinDistance={8}
                    editable
                    eventDurationEditable
                    selectAllow={selectAllow}
                    eventOverlap={false}
                    height="auto"
                    events={loadEvents}
                    select={handleSelect}
                    eventDrop={handleChange}
                    eventResize={handleChange}
                    eventClick={handleEventClick}
                />
            </div>

        </div>
    );
}
