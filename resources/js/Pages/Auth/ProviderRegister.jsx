import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

const CSS = `
.pr { --pr-bg:#F3F5F9; --pr-surface:#FFFFFF; --pr-border:#DCE2EC; --pr-text:#0F1B33; --pr-muted:#56637A; --pr-faint:#8A96AB;
  --pr-accent:#2563EB; --pr-accent-soft:rgba(37,99,235,.08); --pr-teal:#0F766E; --pr-danger:#B42318;
  min-height:100vh; background:var(--pr-bg); color:var(--pr-text); }
.pr-card { background:var(--pr-surface); border:1px solid var(--pr-border); border-radius:20px; }
.pr-input { width:100%; height:44px; border:1px solid var(--pr-border); border-radius:10px; padding:0 12px; font-size:15px; background:#fff; color:var(--pr-text); }
textarea.pr-input { height:auto; padding:10px 12px; resize:vertical; }
.pr-input:focus { outline:none; border-color:var(--pr-accent); box-shadow:0 0 0 3px var(--pr-accent-soft); }
.pr-input[aria-invalid="true"] { border-color:var(--pr-danger); }
.pr-type { display:flex; flex-direction:column; gap:10px; text-align:left; padding:24px; border:1.5px solid var(--pr-border); border-radius:16px; background:#fff;
  transition:border-color .15s ease, background-color .15s ease, box-shadow .15s ease; }
.pr-type:hover { border-color:#9DB4E8; }
.pr-type[aria-checked="true"] { border-color:var(--pr-accent); background:var(--pr-accent-soft); box-shadow:0 0 0 3px var(--pr-accent-soft); }
.pr-plan { display:flex; align-items:center; justify-content:space-between; gap:12px; width:100%; text-align:left; padding:16px 18px; border:1.5px solid var(--pr-border); border-radius:14px; background:#fff; transition:border-color .15s ease, background-color .15s ease; }
.pr-plan:hover { border-color:#9DB4E8; }
.pr-plan[aria-checked="true"] { border-color:var(--pr-accent); background:var(--pr-accent-soft); }
.pr-type:focus-visible, .pr-plan:focus-visible, .pr-btn:focus-visible { outline:2px solid var(--pr-accent); outline-offset:2px; }
.pr-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; height:46px; padding:0 22px; border-radius:12px; font-size:15px; font-weight:600;
  background:var(--pr-accent); color:#fff; transition:background-color .18s ease, box-shadow .18s ease, transform .18s ease; }
.pr-btn:hover:not(:disabled) { background:#3b82f6; box-shadow:0 6px 20px rgba(59,130,246,.35); transform:translateY(-1px); }
.pr-btn:disabled { opacity:.6; cursor:not-allowed; }
.pr-ghost { font-size:14px; font-weight:500; color:var(--pr-muted); padding:10px 6px; }
.pr-ghost:hover { color:var(--pr-text); }
.pr-step { height:4px; border-radius:99px; background:var(--pr-border); transition:background-color .3s ease; }
.pr-step[data-on="true"] { background:var(--pr-accent); }
.pr-fade { animation:pr-in .35s cubic-bezier(.2,.7,.2,1) both; }
@keyframes pr-in { from { opacity:0; transform:translateY(8px); } }
@media (prefers-reduced-motion: reduce) { .pr-fade { animation:none; } .pr-btn, .pr-type, .pr-plan { transition:none; } }
`;

const STEPS = ['Tipo de cuenta', 'Tus datos', 'Acceso y plan'];

// Qué campo vive en qué paso, para llevar al usuario al primer error que devuelva el servidor
const FIELD_STEP = {
    tipo: 0,
    nombre: 1, nombre_organizacion: 1, documento: 1, telefono: 1, ciudad: 1, direccion: 1,
    sector: 1, tamano_equipo: 1, especialidad: 1, titulo_profesional: 1, descripcion: 1,
    plan_id: 2, email: 2, password: 2, password_confirmation: 2, acepta_terminos: 2,
};

const money = (v) => `US$ ${Number(v).toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;

export default function ProviderRegister({ plans }) {
    const [step, setStep] = useState(0);
    const [showPwd, setShowPwd] = useState(false);
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        tipo: '',
        nombre: '', nombre_organizacion: '', documento: '', telefono: '', ciudad: '', direccion: '',
        sector: '', tamano_equipo: '', especialidad: '', titulo_profesional: '', descripcion: '',
        plan_id: plans[0]?.id ?? '', email: '', password: '', password_confirmation: '', acepta_terminos: false,
    });
    const indep = data.tipo === 'independiente';
    const plan = plans.find((p) => p.id === data.plan_id);

    // Si el servidor rechaza algo, se vuelve al primer paso con errores
    useEffect(() => {
        const steps = Object.keys(errors).map((k) => FIELD_STEP[k] ?? 2);
        if (steps.length) setStep(Math.min(...steps));
    }, [errors]);

    const required = useMemo(() => (indep
        ? ['nombre', 'documento', 'especialidad', 'telefono', 'ciudad']
        : ['nombre_organizacion', 'documento', 'sector', 'tamano_equipo', 'nombre', 'telefono', 'ciudad']), [indep]);

    const canNext = step === 0 ? !!data.tipo : step === 1 ? required.every((f) => String(data[f]).trim() !== '') : true;

    const next = () => { if (canNext) setStep((s) => Math.min(s + 1, 2)); };
    const submit = (e) => {
        e.preventDefault();
        if (step < 2) return next();
        post(route('provider.register'), { onFinish: () => setData((d) => ({ ...d, password: '', password_confirmation: '' })) });
    };

    const set = (field) => (e) => { setData(field, e.target.value); if (errors[field]) clearErrors(field); };

    return (
        <div className="pr font-sans">
            <Head title="Registra tu consultoría" />
            <style dangerouslySetInnerHTML={{ __html: CSS }} />

            <header className="border-b" style={{ borderColor: 'var(--pr-border)', background: 'var(--pr-surface)' }}>
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
                    <Link href="/" aria-label="Ir al inicio"><img src="/imagenes/logo.png" alt="Fincconect" className="h-10 w-auto" /></Link>
                    <p className="text-sm" style={{ color: 'var(--pr-muted)' }}>
                        ¿Ya tienes cuenta? <Link href={route('login')} className="font-semibold" style={{ color: 'var(--pr-accent)' }}>Inicia sesión</Link>
                    </p>
                </div>
            </header>

            <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:py-12">
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl" style={{ textWrap: 'balance' }}>Publica tus servicios de consultoría</h1>
                    <p className="mt-2 text-[15px]" style={{ color: 'var(--pr-muted)' }}>Crea tu cuenta como consultor independiente o como empresa. Revisamos cada solicitud antes de publicarla.</p>

                    <ol className="mt-6 grid grid-cols-3 gap-3" aria-label="Pasos del registro">
                        {STEPS.map((label, i) => (
                            <li key={label} aria-current={i === step ? 'step' : undefined}>
                                <div className="pr-step" data-on={i <= step} />
                                <p className="mt-2 text-xs font-medium" style={{ color: i <= step ? 'var(--pr-text)' : 'var(--pr-faint)' }}>{i + 1}. {label}</p>
                            </li>
                        ))}
                    </ol>

                    <form onSubmit={submit} noValidate className="pr-card mt-6 p-5 sm:p-8">
                        {step === 0 && (
                            <div key="s0" className="pr-fade">
                                <h2 className="text-lg font-semibold">¿Cómo vas a ofrecer tus servicios?</h2>
                                <div className="mt-5 grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Tipo de cuenta">
                                    <TypeCard
                                        checked={data.tipo === 'independiente'}
                                        onSelect={() => setData('tipo', 'independiente')}
                                        title="Consultor independiente"
                                        text="Trabajas por tu cuenta. Tú atiendes las citas y manejas tu propia agenda."
                                        icon={<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>}
                                    />
                                    <TypeCard
                                        checked={data.tipo === 'empresa'}
                                        onSelect={() => setData('tipo', 'empresa')}
                                        title="Empresa consultora"
                                        text="Tienes un equipo de consultores. Administras sus horarios, servicios y desempeño."
                                        icon={<><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M9 7h1M14 7h1M9 11h1M14 11h1M10 21v-4h4v4" /></>}
                                    />
                                </div>
                                {errors.tipo && <FieldError>{errors.tipo}</FieldError>}
                            </div>
                        )}

                        {step === 1 && (
                            <div key="s1" className="pr-fade">
                                <h2 className="text-lg font-semibold">{indep ? 'Tus datos profesionales' : 'Datos de la empresa'}</h2>
                                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                    {!indep && <>
                                        <Field label="Razón social" error={errors.nombre_organizacion} className="sm:col-span-2">
                                            <input className="pr-input" value={data.nombre_organizacion} onChange={set('nombre_organizacion')} aria-invalid={!!errors.nombre_organizacion} autoComplete="organization" />
                                        </Field>
                                        <Field label="NIT" error={errors.documento}>
                                            <input className="pr-input" value={data.documento} onChange={set('documento')} aria-invalid={!!errors.documento} placeholder="900123456-7" />
                                        </Field>
                                        <Field label="Sector" error={errors.sector}>
                                            <input className="pr-input" value={data.sector} onChange={set('sector')} aria-invalid={!!errors.sector} placeholder="Ej: Finanzas corporativas" />
                                        </Field>
                                        <Field label="Número de consultores" error={errors.tamano_equipo}>
                                            <input type="number" min="1" className="pr-input" value={data.tamano_equipo} onChange={set('tamano_equipo')} aria-invalid={!!errors.tamano_equipo} />
                                        </Field>
                                        <Field label="Nombre del representante" error={errors.nombre}>
                                            <input className="pr-input" value={data.nombre} onChange={set('nombre')} aria-invalid={!!errors.nombre} autoComplete="name" />
                                        </Field>
                                    </>}
                                    {indep && <>
                                        <Field label="Nombre completo" error={errors.nombre}>
                                            <input className="pr-input" value={data.nombre} onChange={set('nombre')} aria-invalid={!!errors.nombre} autoComplete="name" />
                                        </Field>
                                        <Field label="Cédula" error={errors.documento}>
                                            <input className="pr-input" value={data.documento} onChange={set('documento')} aria-invalid={!!errors.documento} inputMode="numeric" />
                                        </Field>
                                        <Field label="Especialidad" error={errors.especialidad}>
                                            <input className="pr-input" value={data.especialidad} onChange={set('especialidad')} aria-invalid={!!errors.especialidad} placeholder="Ej: Planeación tributaria" />
                                        </Field>
                                        <Field label="Título profesional (opcional)" error={errors.titulo_profesional}>
                                            <input className="pr-input" value={data.titulo_profesional} onChange={set('titulo_profesional')} placeholder="Ej: Contador público" />
                                        </Field>
                                    </>}
                                    <Field label="Teléfono" error={errors.telefono}>
                                        <input type="tel" className="pr-input" value={data.telefono} onChange={set('telefono')} aria-invalid={!!errors.telefono} autoComplete="tel" placeholder="+57 300 000 0000" />
                                    </Field>
                                    <Field label="Ciudad" error={errors.ciudad}>
                                        <input className="pr-input" value={data.ciudad} onChange={set('ciudad')} aria-invalid={!!errors.ciudad} autoComplete="address-level2" />
                                    </Field>
                                    <Field label={indep ? 'Dirección de atención (opcional)' : 'Dirección (opcional)'} error={errors.direccion} className="sm:col-span-2">
                                        <input className="pr-input" value={data.direccion} onChange={set('direccion')} autoComplete="street-address" />
                                    </Field>
                                    <Field label={indep ? 'Sobre ti (opcional)' : 'Descripción de la empresa (opcional)'} hint="La verán tus clientes en tu página de reservas." error={errors.descripcion} className="sm:col-span-2">
                                        <textarea rows={3} className="pr-input" value={data.descripcion} onChange={set('descripcion')} maxLength={1000} />
                                    </Field>
                                </div>
                            </div>
                        )}

                        {step === 2 && (
                            <div key="s2" className="pr-fade">
                                <h2 className="text-lg font-semibold">Tu acceso y tu plan</h2>
                                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                    <Field label="Correo" hint="Con este correo inicias sesión." error={errors.email} className="sm:col-span-2">
                                        <input type="email" className="pr-input" value={data.email} onChange={set('email')} aria-invalid={!!errors.email} autoComplete="email" />
                                    </Field>
                                    <Field label="Contraseña" hint="Mínimo 8 caracteres, con letras y números." error={errors.password}>
                                        <div className="relative">
                                            <input type={showPwd ? 'text' : 'password'} className="pr-input" style={{ paddingRight: 80 }} value={data.password} onChange={set('password')} aria-invalid={!!errors.password} autoComplete="new-password" />
                                            <button type="button" onClick={() => setShowPwd((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium" style={{ color: 'var(--pr-accent)' }}>
                                                {showPwd ? 'Ocultar' : 'Mostrar'}
                                            </button>
                                        </div>
                                    </Field>
                                    <Field label="Confirmar contraseña" error={errors.password_confirmation}>
                                        <input type={showPwd ? 'text' : 'password'} className="pr-input" value={data.password_confirmation} onChange={set('password_confirmation')} autoComplete="new-password" />
                                    </Field>
                                </div>

                                <fieldset className="mt-6">
                                    <legend className="mb-3 text-sm font-medium">Plan</legend>
                                    <div className="grid gap-3" role="radiogroup" aria-label="Plan">
                                        {plans.map((p) => (
                                            <button key={p.id} type="button" role="radio" aria-checked={data.plan_id === p.id} onClick={() => setData('plan_id', p.id)} className="pr-plan">
                                                <span className="min-w-0">
                                                    <span className="block text-[15px] font-semibold">{p.nombre}</span>
                                                    <span className="block text-xs" style={{ color: 'var(--pr-muted)' }}>
                                                        Hasta {p.max_profesionales} {p.max_profesionales === 1 ? 'consultor' : 'consultores'} · {p.max_servicios} servicios · {p.max_citas_mes} citas al mes
                                                    </span>
                                                </span>
                                                <span className="flex-shrink-0 text-right">
                                                    <span className="block text-lg font-bold" style={{ fontVariantNumeric: 'tabular-nums' }}>{money(p.precio_mensual)}</span>
                                                    <span className="block text-xs" style={{ color: 'var(--pr-faint)' }}>al mes</span>
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                    {errors.plan_id && <FieldError>{errors.plan_id}</FieldError>}
                                </fieldset>

                                <label className="mt-6 flex items-start gap-3 text-sm" style={{ color: 'var(--pr-muted)' }}>
                                    <input type="checkbox" className="mt-0.5 h-4 w-4 rounded" checked={data.acepta_terminos} onChange={(e) => setData('acepta_terminos', e.target.checked)} />
                                    <span>Confirmo que los datos son reales y acepto que Fincconect los verifique antes de publicar mi perfil.</span>
                                </label>
                                {errors.acepta_terminos && <FieldError>{errors.acepta_terminos}</FieldError>}
                            </div>
                        )}

                        <div className="mt-8 flex items-center justify-between gap-3 border-t pt-5" style={{ borderColor: 'var(--pr-border)' }}>
                            {step > 0
                                ? <button type="button" onClick={() => setStep((s) => s - 1)} className="pr-ghost">← Atrás</button>
                                : <Link href="/" className="pr-ghost">Volver al inicio</Link>}
                            <button type="submit" className="pr-btn" disabled={!canNext || processing || (step === 2 && !data.acepta_terminos)}>
                                {step < 2 ? 'Continuar' : processing ? 'Creando tu cuenta…' : 'Enviar solicitud'}
                            </button>
                        </div>
                    </form>
                </div>

                <aside className="lg:pt-[118px]">
                    <div className="pr-card p-6 lg:sticky lg:top-6">
                        <h2 className="text-sm font-semibold">Qué pasa después</h2>
                        <ol className="mt-4 space-y-4 text-sm">
                            {[
                                ['Envías tu solicitud', 'Entras de inmediato a tu panel.'],
                                ['Configuras tu oferta', indep ? 'Tus servicios y tu horario de atención.' : 'Tus consultores, servicios y horarios.'],
                                ['Te aprobamos', 'Revisamos tus datos y te avisamos por correo.'],
                                ['Recibes reservas', 'Tu página pública queda visible para los clientes.'],
                            ].map(([t, d], i) => (
                                <li key={t} className="flex gap-3">
                                    <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold" style={{ background: 'var(--pr-accent-soft)', color: 'var(--pr-accent)' }}>{i + 1}</span>
                                    <span><span className="block font-medium">{t}</span><span style={{ color: 'var(--pr-muted)' }}>{d}</span></span>
                                </li>
                            ))}
                        </ol>
                        {plan && (
                            <div className="mt-6 rounded-xl p-4 text-sm" style={{ background: 'var(--pr-bg)' }}>
                                <p style={{ color: 'var(--pr-muted)' }}>Plan elegido</p>
                                <p className="mt-0.5 font-semibold">{plan.nombre} · {money(plan.precio_mensual)}/mes</p>
                            </div>
                        )}
                    </div>
                </aside>
            </main>
        </div>
    );
}

function TypeCard({ checked, onSelect, title, text, icon }) {
    return (
        <button type="button" role="radio" aria-checked={checked} onClick={onSelect} className="pr-type">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: checked ? 'var(--pr-accent)' : 'var(--pr-bg)', color: checked ? '#fff' : 'var(--pr-accent)' }}>
                <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>
            </span>
            <span className="text-base font-semibold">{title}</span>
            <span className="text-sm" style={{ color: 'var(--pr-muted)' }}>{text}</span>
        </button>
    );
}

function Field({ label, hint, error, className = '', children }) {
    return (
        <label className={`block min-w-0 ${className}`}>
            <span className="mb-1.5 block text-sm font-medium">{label}</span>
            {children}
            {error ? <FieldError>{error}</FieldError> : hint && <span className="mt-1 block text-xs" style={{ color: 'var(--pr-faint)' }}>{hint}</span>}
        </label>
    );
}

function FieldError({ children }) {
    return <span className="mt-1 block text-xs" style={{ color: 'var(--pr-danger)' }}>{children}</span>;
}
