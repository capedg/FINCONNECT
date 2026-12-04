import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { DASH_CSS, PageHeader } from '@/Components/Admin/DashboardKit';

const PAGE_CSS = `
.pf-input { width:100%; height:42px; border:1px solid var(--fa-border); border-radius:10px; padding:0 12px; font-size:14px; background:var(--fa-surface); color:var(--fa-text); }
.pf-input:focus { outline:none; border-color:var(--fa-accent); box-shadow:0 0 0 3px var(--fa-accent-soft); }
textarea.pf-input { height:auto; padding:10px 12px; resize:vertical; }
.pf-input[aria-invalid="true"] { border-color:var(--fa-danger); }
.pf-service { display:flex; align-items:center; gap:12px; width:100%; text-align:left; padding:12px 14px; border:1px solid var(--fa-border); border-radius:12px; background:var(--fa-surface); transition:border-color .15s ease, background-color .15s ease; }
.pf-service:hover { border-color:var(--fa-faint); }
.pf-service[aria-checked="true"] { border-color:var(--fa-accent); background:var(--fa-accent-soft); }
.pf-service:focus-visible, .pf-switch:focus-visible { outline:2px solid var(--fa-accent); outline-offset:2px; }
.pf-box { width:18px; height:18px; flex-shrink:0; border-radius:5px; border:1.5px solid var(--fa-faint); display:flex; align-items:center; justify-content:center; color:#fff; transition:background-color .15s ease, border-color .15s ease; }
.pf-service[aria-checked="true"] .pf-box { background:var(--fa-accent); border-color:var(--fa-accent); }
.pf-switch { position:relative; width:40px; height:24px; flex-shrink:0; border-radius:999px; background:var(--fa-neutral-soft); border:1px solid var(--fa-border); transition:background-color .2s ease; }
.pf-switch::after { content:''; position:absolute; top:2px; left:2px; width:18px; height:18px; border-radius:50%; background:#fff; box-shadow:0 1px 2px rgba(0,0,0,.25); transition:transform .2s ease; }
.pf-switch[aria-checked="true"] { background:var(--fa-accent); border-color:var(--fa-accent); }
.pf-switch[aria-checked="true"]::after { transform:translateX(16px); }
@media (prefers-reduced-motion: reduce) { .pf-switch, .pf-switch::after, .pf-service { transition:none; } }
`;

export default function Form({ professional, services }) {
    const isEdit = !!professional;
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, put, processing, errors } = useForm({
        nombre: professional?.nombre || '',
        email: professional?.email || '',
        telefono: professional?.telefono || '',
        especialidad: professional?.especialidad || '',
        titulo_profesional: professional?.titulo_profesional || '',
        biografia: professional?.biografia || '',
        is_active: professional ? !!professional.is_active : true,
        service_ids: professional?.services ? professional.services.map((s) => s.id) : [],
        create_user_account: false,
        password: '',
    });

    const toggleService = (id) => setData('service_ids', data.service_ids.includes(id) ? data.service_ids.filter((x) => x !== id) : [...data.service_ids, id]);
    const submit = (e) => {
        e.preventDefault();
        isEdit ? put(route('admin.professionals.update', professional.id)) : post(route('admin.professionals.store'));
    };

    return (
        <AdminLayout currentRoute="admin.professionals.index">
            <Head title={isEdit ? `Editar · ${professional.nombre}` : 'Agregar consultor'} />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS + PAGE_CSS }} />

            <div className="fd-page mx-auto w-full max-w-3xl px-5 py-7 lg:px-10 lg:py-10">
                <nav aria-label="Ruta" className="mb-3 text-xs" style={{ color: 'var(--fa-muted)' }}>
                    <Link href={route('admin.professionals.index')} className="hover:underline">Profesionales</Link>
                    <span aria-hidden="true"> / </span>
                    {isEdit && <><Link href={route('admin.professionals.show', professional.id)} className="hover:underline">{professional.nombre}</Link><span aria-hidden="true"> / </span></>}
                    <span style={{ color: 'var(--fa-text)' }}>{isEdit ? 'Editar' : 'Nuevo'}</span>
                </nav>
                <PageHeader
                    title={isEdit ? 'Editar consultor' : 'Agregar consultor'}
                    subtitle={isEdit ? 'Los cambios se reflejan de inmediato en tu página de reservas.' : 'Aparecerá en tu página de reservas para los servicios que le asignes.'}
                />

                <form onSubmit={submit} className="space-y-6" noValidate>
                    <Section title="Datos del consultor">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Field label="Nombre completo" error={errors.nombre}>
                                <input className="pf-input" autoComplete="name" value={data.nombre} onChange={(e) => setData('nombre', e.target.value)} aria-invalid={!!errors.nombre} required />
                            </Field>
                            <Field label="Correo" hint={isEdit ? undefined : 'Con este correo iniciará sesión si le creas una cuenta.'} error={errors.email}>
                                <input type="email" className="pf-input" autoComplete="email" value={data.email} onChange={(e) => setData('email', e.target.value)} aria-invalid={!!errors.email} required />
                            </Field>
                            <Field label="Especialidad" error={errors.especialidad}>
                                <input className="pf-input" placeholder="Ej: Finanzas corporativas" value={data.especialidad} onChange={(e) => setData('especialidad', e.target.value)} aria-invalid={!!errors.especialidad} required />
                            </Field>
                            <Field label="Título profesional (opcional)" error={errors.titulo_profesional}>
                                <input className="pf-input" placeholder="Ej: Magíster en Finanzas" value={data.titulo_profesional} onChange={(e) => setData('titulo_profesional', e.target.value)} />
                            </Field>
                            <Field label="Teléfono (opcional)" error={errors.telefono}>
                                <input type="tel" className="pf-input" autoComplete="tel" placeholder="+57 300 000 0000" value={data.telefono} onChange={(e) => setData('telefono', e.target.value)} />
                            </Field>
                        </div>
                        <Field label="Biografía (opcional)" hint="La verán tus clientes al elegir consultor." error={errors.biografia} className="mt-4">
                            <textarea rows={4} className="pf-input" value={data.biografia} onChange={(e) => setData('biografia', e.target.value)}
                                placeholder="Experiencia, certificaciones y en qué puede ayudar." />
                        </Field>
                    </Section>

                    <Section title="Servicios que atiende" aside={`${data.service_ids.length} de ${services.length}`}>
                        {services.length ? (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Servicios">
                                {services.map((s) => {
                                    const checked = data.service_ids.includes(s.id);
                                    return (
                                        <button key={s.id} type="button" role="checkbox" aria-checked={checked} onClick={() => toggleService(s.id)} className="pf-service">
                                            <span className="pf-box" aria-hidden="true">
                                                {checked && <svg className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12" /></svg>}
                                            </span>
                                            <span className="min-w-0">
                                                <span className="block truncate text-sm font-medium">{s.nombre}</span>
                                                <span className="block text-xs" style={{ color: 'var(--fa-muted)' }}>{s.duracion_minutos} min · ${Number(s.precio).toLocaleString('es-CO')}</span>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-sm" style={{ color: 'var(--fa-muted)' }}>
                                Aún no hay servicios. <Link href={route('admin.services.create')} className="fd-link">Crea uno</Link> para asignárselo.
                            </p>
                        )}
                        {errors.service_ids && <p className="mt-2 text-xs" style={{ color: 'var(--fa-danger)' }}>{errors.service_ids}</p>}
                    </Section>

                    <Section title="Estado y acceso">
                        <Toggle
                            checked={data.is_active}
                            onChange={(v) => setData('is_active', v)}
                            label="Recibe reservas"
                            hint={data.is_active ? 'Aparece en tu página de reservas.' : 'Queda oculto para los clientes; sus citas y su historial se conservan.'}
                        />
                        {!isEdit && (
                            <div className="mt-5 border-t pt-5" style={{ borderColor: 'var(--fa-border)' }}>
                                <Toggle
                                    checked={data.create_user_account}
                                    onChange={(v) => setData('create_user_account', v)}
                                    label="Crear su cuenta de acceso"
                                    hint="Podrá entrar a su agenda, cerrar sus citas y manejar su horario."
                                />
                                {data.create_user_account && (
                                    <Field label="Contraseña inicial" hint="Mínimo 8 caracteres. Compártela con el consultor por un canal seguro." error={errors.password} className="mt-4 max-w-sm">
                                        <div className="relative">
                                            <input type={showPassword ? 'text' : 'password'} className="pf-input" style={{ paddingRight: 84 }} autoComplete="new-password" minLength={8}
                                                value={data.password} onChange={(e) => setData('password', e.target.value)} aria-invalid={!!errors.password} required />
                                            <button type="button" onClick={() => setShowPassword((v) => !v)} className="fd-link absolute right-3 top-1/2 -translate-y-1/2">
                                                {showPassword ? 'Ocultar' : 'Mostrar'}
                                            </button>
                                        </div>
                                    </Field>
                                )}
                            </div>
                        )}
                    </Section>

                    <div className="flex items-center justify-end gap-2">
                        <Link href={isEdit ? route('admin.professionals.show', professional.id) : route('admin.professionals.index')} className="fd-btn fd-btn-secondary">Cancelar</Link>
                        <button type="submit" disabled={processing} className="fd-btn fd-btn-primary">
                            {processing ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Agregar consultor'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}

function Section({ title, aside, children }) {
    return (
        <section className="fd-panel p-5 sm:p-6">
            <div className="mb-4 flex items-baseline justify-between gap-3">
                <h2 className="text-sm font-semibold">{title}</h2>
                {aside && <span className="fd-num text-xs" style={{ color: 'var(--fa-muted)' }}>{aside}</span>}
            </div>
            {children}
        </section>
    );
}

function Field({ label, hint, error, className = '', children }) {
    return (
        <label className={`block ${className}`}>
            <span className="mb-1.5 block text-sm font-medium">{label}</span>
            {children}
            {error ? (
                <span className="mt-1 block text-xs" style={{ color: 'var(--fa-danger)' }}>{error}</span>
            ) : hint && (
                <span className="mt-1 block text-xs" style={{ color: 'var(--fa-muted)' }}>{hint}</span>
            )}
        </label>
    );
}

function Toggle({ checked, onChange, label, hint }) {
    return (
        <div className="flex items-start justify-between gap-4">
            <div>
                <p className="text-sm font-medium">{label}</p>
                {hint && <p className="mt-0.5 text-xs" style={{ color: 'var(--fa-muted)' }}>{hint}</p>}
            </div>
            <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className="pf-switch" />
        </div>
    );
}
