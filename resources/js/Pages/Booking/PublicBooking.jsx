import { Head, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';

// Portal público de reservas: lo ve el cliente final, con el color de marca de cada organización.
const CSS = `
.pb { --pb-bg:#f4f6fa; --pb-surface:#fff; --pb-border:#e3e8f0; --pb-text:#0e1a2b; --pb-muted:#526179; --pb-faint:#7d8ca3;
  --pb-soft:color-mix(in srgb, var(--pb-accent) 9%, #fff); --pb-ring:color-mix(in srgb, var(--pb-accent) 28%, transparent);
  background:var(--pb-bg); color:var(--pb-text); min-height:100dvh; }
.pb-card { background:var(--pb-surface); border:1px solid var(--pb-border); border-radius:16px; }
.pb-option { display:flex; width:100%; text-align:left; gap:14px; padding:16px; border:1px solid var(--pb-border); border-radius:14px; background:var(--pb-surface);
  transition:border-color .18s ease, background-color .18s ease, box-shadow .18s ease; }
.pb-option:hover { border-color:color-mix(in srgb, var(--pb-accent) 45%, var(--pb-border)); }
.pb-option[aria-checked="true"] { border-color:var(--pb-accent); background:var(--pb-soft); box-shadow:0 0 0 3px var(--pb-ring); }
.pb-option:focus-visible, .pb-chip:focus-visible, .pb-btn:focus-visible, .pb-step:focus-visible { outline:2px solid var(--pb-accent); outline-offset:2px; }
.pb-chip { border:1px solid var(--pb-border); border-radius:12px; background:var(--pb-surface); transition:border-color .15s ease, background-color .15s ease, color .15s ease; font-variant-numeric:tabular-nums; }
.pb-chip:hover:not(:disabled) { border-color:var(--pb-accent); }
.pb-chip[aria-pressed="true"], .pb-chip[aria-checked="true"] { background:var(--pb-accent); border-color:var(--pb-accent); color:#fff; }
.pb-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; height:44px; padding:0 22px; border-radius:12px; font-size:15px; font-weight:600;
  background:var(--pb-accent); color:#fff; transition:filter .18s ease, box-shadow .2s ease, transform .12s ease; }
.pb-btn:hover:not(:disabled) { filter:brightness(1.08); box-shadow:0 8px 22px -6px color-mix(in srgb, var(--pb-accent) 70%, transparent); }
.pb-btn:active:not(:disabled) { transform:scale(.98); }
.pb-btn:disabled { opacity:.45; cursor:not-allowed; }
.pb-btn.is-busy { opacity:1; cursor:progress; }
.pb-confirm { position:relative; overflow:hidden; isolation:isolate; min-width:190px; }
.pb-confirm::after { content:''; position:absolute; inset:0; z-index:-1; pointer-events:none;
  background:linear-gradient(105deg, transparent 35%, rgba(255,255,255,.4) 50%, transparent 65%);
  transform:translateX(-120%); animation:pb-sheen 3.5s ease-in-out .8s infinite; }
.pb-confirm:disabled::after { animation:none; }
@keyframes pb-sheen { 0% { transform:translateX(-120%); } 25%, 100% { transform:translateX(120%); } }
.pb-spinner { width:18px; height:18px; border-radius:50%; border:2px solid rgba(255,255,255,.35); border-top-color:#fff; animation:pb-spin .7s linear infinite; }
@keyframes pb-spin { to { transform:rotate(360deg); } }
.pb-ghost { font-size:14px; font-weight:500; color:var(--pb-muted); padding:10px 6px; }
.pb-ghost:hover { color:var(--pb-text); }
.pb-input { width:100%; height:44px; border:1px solid var(--pb-border); border-radius:10px; padding:0 12px; font-size:15px; background:#fff; color:var(--pb-text); }
.pb-input:focus { outline:none; border-color:var(--pb-accent); box-shadow:0 0 0 3px var(--pb-ring); }
textarea.pb-input { height:auto; padding:10px 12px; resize:vertical; }
.pb-days { display:flex; gap:8px; overflow-x:auto; padding:2px 2px 8px; scroll-snap-type:x mandatory; scrollbar-width:thin; }
.pb-days > * { scroll-snap-align:start; flex:0 0 auto; }
.pb-skel { background:linear-gradient(90deg, #eef1f5 25%, #f7f9fb 50%, #eef1f5 75%); background-size:200% 100%; animation:pb-shimmer 1.2s infinite; border-radius:12px; }
@keyframes pb-shimmer { to { background-position:-200% 0; } }
.pb-enter { animation:pb-in .35s cubic-bezier(.22,1,.36,1) both; }
@keyframes pb-in { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:none; } }
@media (prefers-reduced-motion: reduce) { .pb-enter, .pb-skel, .pb-confirm::after { animation:none; } .pb-option, .pb-chip, .pb-btn { transition:none; } }
`;

const STEPS = ['Servicio', 'Consultor', 'Fecha y hora', 'Tus datos'];
const MODALITY = { virtual: 'Virtual', presencial: 'Presencial', hibrida: 'Virtual o presencial' };

// Fechas en hora local (toISOString usaría UTC y de noche mostraría el día siguiente)
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmt = (d, o) => new Intl.DateTimeFormat('es-CO', o).format(d);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const longDate = (s) => cap(fmt(parseYmd(s), { weekday: 'long', day: 'numeric', month: 'long' }));
const price = (v) => `$${Number(v ?? 0).toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;
const to12h = (t) => {
    const [h, m] = t.split(':').map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`;
};

export default function PublicBooking({ organization, services, professionals }) {
    const { flash } = usePage().props;
    const accent = organization.color_primario || '#2563EB';
    const today = useMemo(() => new Date(), []);
    const days = useMemo(() => Array.from({ length: 14 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)), [today]);

    const [step, setStep] = useState(1);
    const { data, setData, post, processing, errors } = useForm({
        servicio_id: services?.[0]?.id || '',
        profesional_id: '',
        fecha: ymd(today),
        hora_inicio: '',
        modalidad: 'virtual',
        nombre: '', email: '', telefono: '', notas: '',
    });

    const [slots, setSlots] = useState([]);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [slotError, setSlotError] = useState('');

    const service = services.find((s) => String(s.id) === String(data.servicio_id));
    const available = professionals.filter((p) => !service || !p.services?.length || p.services.some((s) => s.id === service.id));
    const professional = professionals.find((p) => String(p.id) === String(data.profesional_id));

    // Al cambiar de servicio: si el consultor elegido no lo atiende, se toma el primero que sí; la modalidad sigue al servicio
    useEffect(() => {
        if (!available.some((p) => String(p.id) === String(data.profesional_id))) {
            setData((d) => ({ ...d, profesional_id: available[0]?.id ?? '', hora_inicio: '' }));
        }
        if (service && service.modalidad !== 'hibrida') setData('modalidad', service.modalidad);
    }, [data.servicio_id]);

    useEffect(() => {
        if (step !== 3 || !data.profesional_id || !data.servicio_id || !data.fecha) return;
        let cancelled = false;
        setLoadingSlots(true); setSlotError('');
        axios.get(route('booking.slots', organization.slug), {
            params: { profesional_id: data.profesional_id, servicio_id: data.servicio_id, fecha: data.fecha },
        })
            .then(({ data: res }) => {
                if (cancelled) return;
                setSlots(res.slots || []);
                if (!res.slots?.length) setSlotError('No hay horarios libres este día. Prueba con otra fecha.');
            })
            .catch(() => { if (!cancelled) { setSlots([]); setSlotError('No pudimos consultar la disponibilidad. Inténtalo de nuevo.'); } })
            .finally(() => { if (!cancelled) setLoadingSlots(false); });
        return () => { cancelled = true; };
    }, [step, data.fecha, data.profesional_id, data.servicio_id]);

    const pickDate = (value) => setData((d) => ({ ...d, fecha: value, hora_inicio: '' }));

    const slotGroups = useMemo(() => {
        const groups = [['Mañana', []], ['Tarde', []], ['Noche', []]];
        slots.forEach((s) => {
            const h = Number(s.start_time.slice(0, 2));
            groups[h < 12 ? 0 : h < 18 ? 1 : 2][1].push(s);
        });
        return groups.filter(([, items]) => items.length);
    }, [slots]);

    const canContinue = { 1: !!service, 2: !!professional, 3: !!data.hora_inicio }[step];
    const submit = (e) => { e.preventDefault(); post(route('booking.store', organization.slug), { preserveScroll: true }); };

    return (
        <div className="pb font-sans" style={{ '--pb-accent': accent }}>
            <Head title={`Agenda tu cita · ${organization.nombre}`} />
            <style dangerouslySetInnerHTML={{ __html: CSS }} />

            <header className="border-b" style={{ background: 'var(--pb-surface)', borderColor: 'var(--pb-border)' }}>
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-base font-bold text-white" style={{ background: accent }} aria-hidden="true">
                            {organization.nombre.charAt(0)}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{organization.nombre}</p>
                            <p className="text-xs" style={{ color: 'var(--pb-faint)' }}>Reserva tu cita en línea</p>
                        </div>
                    </div>
                    <p className="flex-shrink-0 text-xs font-medium" style={{ color: 'var(--pb-muted)' }}>Paso {step} de {STEPS.length}</p>
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
                <Stepper step={step} onGo={setStep} />

                {(flash?.error || errors.hora_inicio || errors.profesional_id) && (
                    <div role="alert" className="mb-5 rounded-xl border px-4 py-3 text-sm" style={{ background: '#fdecec', borderColor: '#f5c2c2', color: '#b91c1c' }}>
                        {flash?.error || errors.hora_inicio || errors.profesional_id}
                    </div>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
                    <section className="pb-card p-5 sm:p-7" aria-labelledby="pb-step-title">
                        {step === 1 && (
                            <div key="s1" className="pb-enter">
                                <StepTitle title="¿Qué necesitas?" text="Elige el tipo de consultoría." />
                                <div role="radiogroup" aria-label="Servicios" className="space-y-3">
                                    {services.map((s) => (
                                        <button key={s.id} type="button" role="radio" aria-checked={String(data.servicio_id) === String(s.id)}
                                            onClick={() => setData('servicio_id', s.id)} className="pb-option items-start">
                                            <div className="min-w-0 flex-1">
                                                <p className="font-semibold">{s.nombre}</p>
                                                {s.descripcion && <p className="mt-1 text-sm" style={{ color: 'var(--pb-muted)' }}>{s.descripcion}</p>}
                                                <p className="mt-2 text-xs" style={{ color: 'var(--pb-faint)' }}>{s.duracion_minutos} min · {MODALITY[s.modalidad] ?? s.modalidad}</p>
                                            </div>
                                            <p className="flex-shrink-0 text-lg font-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>{price(s.precio)}</p>
                                        </button>
                                    ))}
                                    {!services.length && <Empty text="Esta organización aún no publica servicios." />}
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div key="s2" className="pb-enter">
                                <StepTitle title="¿Con quién?" text={`Consultores que atienden ${service?.nombre ?? 'este servicio'}.`} />
                                <div role="radiogroup" aria-label="Consultores" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {available.map((p) => (
                                        <button key={p.id} type="button" role="radio" aria-checked={String(data.profesional_id) === String(p.id)}
                                            onClick={() => setData((d) => ({ ...d, profesional_id: p.id, hora_inicio: '' }))} className="pb-option items-start">
                                            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-base font-semibold"
                                                style={{ background: 'var(--pb-soft)', color: accent }} aria-hidden="true">
                                                {p.nombre.charAt(0)}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-semibold">{p.nombre}</p>
                                                <p className="text-sm" style={{ color: accent }}>{p.especialidad}</p>
                                                {p.biografia && <p className="mt-1 line-clamp-2 text-xs" style={{ color: 'var(--pb-muted)' }}>{p.biografia}</p>}
                                            </div>
                                        </button>
                                    ))}
                                    {!available.length && <Empty text="Ningún consultor atiende este servicio por ahora." />}
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <div key="s3" className="pb-enter">
                                <StepTitle title="¿Cuándo?" text={`Horarios de ${professional?.nombre ?? 'tu consultor'} para ${service?.duracion_minutos ?? ''} minutos.`} />
                                <div className="pb-days" role="group" aria-label="Próximos días">
                                    {days.map((d) => {
                                        const value = ymd(d);
                                        return (
                                            <button key={value} type="button" aria-pressed={data.fecha === value} onClick={() => pickDate(value)}
                                                className="pb-chip flex w-16 flex-col items-center py-2.5">
                                                <span className="text-[11px] font-medium uppercase opacity-80">{fmt(d, { weekday: 'short' }).replace('.', '')}</span>
                                                <span className="text-lg font-bold leading-tight">{d.getDate()}</span>
                                                <span className="text-[11px] opacity-80">{fmt(d, { month: 'short' }).replace('.', '')}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                                <label className="mt-2 flex items-center gap-2 text-sm" style={{ color: 'var(--pb-muted)' }}>
                                    Otra fecha:
                                    <input type="date" min={ymd(today)} value={data.fecha} onChange={(e) => e.target.value && pickDate(e.target.value)}
                                        className="pb-input" style={{ width: 'auto', height: 36 }} />
                                </label>

                                <h3 className="mb-3 mt-6 text-sm font-semibold">{longDate(data.fecha)}</h3>
                                {loadingSlots ? (
                                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-busy="true" aria-label="Consultando horarios">
                                        {Array.from({ length: 8 }, (_, i) => <div key={i} className="pb-skel h-11" />)}
                                    </div>
                                ) : slotError ? (
                                    <div className="rounded-xl border px-4 py-3 text-sm" style={{ background: '#fdf3e2', borderColor: '#f3d9a8', color: '#92400e' }}>{slotError}</div>
                                ) : (
                                    <div className="space-y-5" role="radiogroup" aria-label="Horarios disponibles">
                                        {slotGroups.map(([label, items]) => (
                                            <div key={label}>
                                                <p className="mb-2 text-xs font-semibold uppercase" style={{ color: 'var(--pb-faint)', letterSpacing: '.06em' }}>{label}</p>
                                                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                                                    {items.map((slot) => (
                                                        <button key={slot.start_time} type="button" role="radio" aria-checked={data.hora_inicio === slot.start_time}
                                                            onClick={() => setData('hora_inicio', slot.start_time)} className="pb-chip h-11 text-sm font-medium">
                                                            {to12h(slot.start_time)}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {step === 4 && (
                            <form key="s4" id="pb-form" onSubmit={submit} className="pb-enter space-y-4" noValidate>
                                <StepTitle title="Tus datos" text="Te enviaremos la confirmación a tu correo." />
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <Field label="Nombre completo" error={errors.nombre}>
                                        <input className="pb-input" autoComplete="name" required value={data.nombre} onChange={(e) => setData('nombre', e.target.value)} />
                                    </Field>
                                    <Field label="Correo electrónico" error={errors.email}>
                                        <input className="pb-input" type="email" autoComplete="email" required value={data.email} onChange={(e) => setData('email', e.target.value)} />
                                    </Field>
                                    <Field label="Teléfono (opcional)" error={errors.telefono}>
                                        <input className="pb-input" type="tel" autoComplete="tel" placeholder="+57 300 000 0000" value={data.telefono} onChange={(e) => setData('telefono', e.target.value)} />
                                    </Field>
                                    <Field label="Modalidad" error={errors.modalidad}>
                                        {service?.modalidad === 'hibrida' ? (
                                            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Modalidad">
                                                {['virtual', 'presencial'].map((m) => (
                                                    <button key={m} type="button" role="radio" aria-checked={data.modalidad === m} onClick={() => setData('modalidad', m)} className="pb-chip h-11 text-sm font-medium">
                                                        {MODALITY[m]}
                                                    </button>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="flex h-11 items-center text-sm" style={{ color: 'var(--pb-muted)' }}>{MODALITY[data.modalidad]} (según el servicio)</p>
                                        )}
                                    </Field>
                                </div>
                                <Field label="¿Qué quieres tratar? (opcional)" error={errors.notas}>
                                    <textarea className="pb-input" rows={3} maxLength={500} placeholder="Cuéntale a tu consultor el tema de la sesión."
                                        value={data.notas} onChange={(e) => setData('notas', e.target.value)} />
                                </Field>
                            </form>
                        )}

                        <div className="mt-7 flex items-center justify-between gap-3 border-t pt-5" style={{ borderColor: 'var(--pb-border)' }}>
                            {step > 1 ? <button type="button" onClick={() => setStep(step - 1)} className="pb-ghost">← Atrás</button> : <span />}
                            {step < 4 ? (
                                <button type="button" onClick={() => setStep(step + 1)} disabled={!canContinue} className="pb-btn">Continuar</button>
                            ) : (
                                <button type="submit" form="pb-form" disabled={processing || !data.nombre || !data.email} aria-busy={processing}
                                    className={`pb-btn pb-confirm ${processing ? 'is-busy' : ''}`}>
                                    {processing ? <><span className="pb-spinner" aria-hidden="true" /> Reservando tu cita…</> : 'Confirmar reserva'}
                                </button>
                            )}
                        </div>
                    </section>

                    <Summary service={service} professional={professional} data={data} accent={accent} />
                </div>
            </main>

            <footer className="pb-10 text-center text-xs" style={{ color: 'var(--pb-faint)' }}>Reservas con Fincconect</footer>
        </div>
    );
}

function Stepper({ step, onGo }) {
    return (
        <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Progreso de la reserva">
            {STEPS.map((label, i) => {
                const n = i + 1;
                const done = n < step;
                const current = n === step;
                return (
                    <li key={label}>
                        <button type="button" disabled={!done} onClick={() => onGo(n)} className="pb-step w-full text-left" aria-current={current ? 'step' : undefined}>
                            <span className="block h-1 rounded-full" style={{ background: done || current ? 'var(--pb-accent)' : 'var(--pb-border)', opacity: current ? 1 : done ? 0.55 : 1 }} />
                            <span className="mt-2 block truncate text-xs font-medium" style={{ color: current ? 'var(--pb-text)' : done ? 'var(--pb-muted)' : 'var(--pb-faint)' }}>
                                <span className="hidden sm:inline">{n}. </span>{label}
                            </span>
                        </button>
                    </li>
                );
            })}
        </ol>
    );
}

function StepTitle({ title, text }) {
    return (
        <div className="mb-5">
            <h1 id="pb-step-title" className="text-xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--pb-muted)' }}>{text}</p>
        </div>
    );
}

function Field({ label, error, children }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-medium">{label}</span>
            {children}
            {error && <span className="mt-1 block text-xs" style={{ color: '#b91c1c' }}>{error}</span>}
        </label>
    );
}

function Empty({ text }) {
    return <p className="rounded-xl border border-dashed px-4 py-8 text-center text-sm" style={{ borderColor: 'var(--pb-border)', color: 'var(--pb-muted)' }}>{text}</p>;
}

// Resumen de lo elegido; en escritorio queda fijo al hacer scroll
function Summary({ service, professional, data, accent }) {
    const rows = [
        ['Servicio', service?.nombre],
        ['Consultor', professional?.nombre],
        ['Fecha', data.fecha ? longDate(data.fecha) : null],
        ['Hora', data.hora_inicio ? to12h(data.hora_inicio) : null],
        ['Modalidad', MODALITY[data.modalidad]],
    ];
    return (
        <aside className="pb-card h-fit p-5 lg:sticky lg:top-6" aria-label="Resumen de tu reserva">
            <h2 className="text-sm font-semibold">Tu reserva</h2>
            <dl className="mt-4 space-y-3 text-sm">
                {rows.map(([label, value]) => (
                    <div key={label} className="flex items-baseline justify-between gap-3">
                        <dt style={{ color: 'var(--pb-muted)' }}>{label}</dt>
                        <dd className="text-right font-medium" style={{ color: value ? 'var(--pb-text)' : 'var(--pb-faint)' }}>{value ?? '—'}</dd>
                    </div>
                ))}
            </dl>
            {service && (
                <div className="mt-4 flex items-baseline justify-between border-t pt-4" style={{ borderColor: 'var(--pb-border)' }}>
                    <span className="text-sm" style={{ color: 'var(--pb-muted)' }}>Valor · {service.duracion_minutos} min</span>
                    <span className="text-xl font-bold" style={{ color: accent, fontVariantNumeric: 'tabular-nums' }}>{price(service.precio)}</span>
                </div>
            )}
            <p className="mt-4 text-xs" style={{ color: 'var(--pb-faint)' }}>Recibirás la confirmación y un recordatorio el día anterior por correo.</p>
        </aside>
    );
}
