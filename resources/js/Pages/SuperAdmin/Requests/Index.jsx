import AdminLayout from '@/Layouts/AdminLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { DASH_CSS, EmptyState, PageHeader, Pill, capitalize, fmt } from '@/Components/Admin/DashboardKit';

const PAGE_CSS = `
.rq-dl { display:grid; grid-template-columns:auto 1fr; gap:6px 14px; font-size:13px; }
.rq-dl dt { color:var(--fa-muted); }
.rq-dl dd { margin:0; min-width:0; overflow-wrap:anywhere; }
.rq-input { width:100%; border:1px solid var(--fa-border); border-radius:10px; padding:10px 12px; font-size:14px; background:var(--fa-surface); color:var(--fa-text); resize:vertical; }
.rq-input:focus { outline:none; border-color:var(--fa-accent); box-shadow:0 0 0 3px var(--fa-accent-soft); }
`;

const TABS = [['pendiente', 'Pendientes'], ['aprobada', 'Aprobadas'], ['rechazada', 'Rechazadas']];
const TIPO = { independiente: 'Consultor independiente', empresa: 'Empresa consultora' };
const money = (v) => `US$ ${Number(v).toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;
const since = (iso) => {
    const days = Math.floor((Date.now() - new Date(iso)) / 86400000);
    return days <= 0 ? 'hoy' : days === 1 ? 'hace 1 día' : `hace ${days} días`;
};

export default function Index({ estado, counts, requests }) {
    const [rejecting, setRejecting] = useState(null);
    const [approving, setApproving] = useState(null);
    const go = (e) => router.get(route('superadmin.requests.index'), { estado: e }, { preserveScroll: true });

    const approve = (r) => {
        setApproving(r.id);
        router.post(route('superadmin.requests.approve', r.id), {}, { preserveScroll: true, onFinish: () => setApproving(null) });
    };

    return (
        <AdminLayout currentRoute="superadmin.requests.index">
            <Head title="Solicitudes" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS + PAGE_CSS }} />

            <div className="fd-page mx-auto w-full max-w-6xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title="Solicitudes de prestadores"
                    subtitle="Consultores independientes y empresas que pidieron publicar sus servicios. Nada se publica hasta que lo apruebes."
                />

                <div className="fd-seg mb-5" role="group" aria-label="Estado">
                    {TABS.map(([v, l]) => (
                        <button key={v} type="button" aria-pressed={estado === v} onClick={() => go(v)}>
                            {l} <span className="fd-num opacity-60">{counts[v] ?? 0}</span>
                        </button>
                    ))}
                </div>

                {requests.length ? (
                    <div className="fd-cascade grid gap-4">
                        {requests.map((r) => (
                            <article key={r.id} className="fd-panel p-5 sm:p-6">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-base font-semibold">{r.nombre}</h2>
                                            <Pill tone={r.tipo === 'independiente' ? 'info' : 'neutral'}>{TIPO[r.tipo] ?? r.tipo}</Pill>
                                            {r.responsable && !r.responsable.verificado && <Pill tone="warn">Correo sin verificar</Pill>}
                                        </div>
                                        <p className="mt-1 text-xs" style={{ color: 'var(--fa-muted)' }}>
                                            Solicitada {since(r.creada)} · {capitalize(fmt(new Date(r.creada), { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }))}
                                            {r.revisada && estado !== 'pendiente' && <> · Revisada el {fmt(new Date(r.revisada), { day: 'numeric', month: 'long' })}</>}
                                        </p>
                                    </div>
                                    {estado !== 'aprobada' && (
                                        <div className="flex flex-shrink-0 gap-2">
                                            {estado === 'pendiente' && (
                                                <button type="button" onClick={() => setRejecting(r)} className="fd-btn fd-btn-secondary">Rechazar</button>
                                            )}
                                            <button type="button" onClick={() => approve(r)} disabled={approving === r.id} className="fd-btn fd-btn-primary">
                                                {approving === r.id ? 'Aprobando…' : estado === 'rechazada' ? 'Aprobar de todos modos' : 'Aprobar y publicar'}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-5 grid gap-6 md:grid-cols-3">
                                    <dl className="rq-dl">
                                        <dt>{r.tipo === 'independiente' ? 'Cédula' : 'NIT'}</dt><dd className="font-mono">{r.documento ?? '—'}</dd>
                                        <dt>{r.tipo === 'independiente' ? 'Especialidad' : 'Sector'}</dt><dd>{r.sector ?? '—'}</dd>
                                        {r.tipo === 'empresa' && <><dt>Consultores</dt><dd>{r.tamano_equipo ?? '—'}</dd></>}
                                        <dt>Ciudad</dt><dd>{r.ciudad ?? '—'}</dd>
                                    </dl>
                                    <dl className="rq-dl">
                                        <dt>{r.tipo === 'independiente' ? 'Titular' : 'Representante'}</dt><dd>{r.responsable?.nombre ?? '—'}</dd>
                                        <dt>Correo</dt><dd>{r.responsable?.email ?? r.email ?? '—'}</dd>
                                        <dt>Teléfono</dt><dd>{r.telefono ?? '—'}</dd>
                                    </dl>
                                    <dl className="rq-dl">
                                        <dt>Plan</dt><dd>{r.plan ? `${r.plan.nombre} · ${money(r.plan.precio)}/mes` : '—'}</dd>
                                        <dt>Configurado</dt>
                                        <dd>
                                            {r.servicios} {r.servicios === 1 ? 'servicio' : 'servicios'} · {r.profesionales} {r.profesionales === 1 ? 'consultor' : 'consultores'}
                                            {r.servicios === 0 && <span style={{ color: 'var(--fa-warn)' }}> (aún sin servicios)</span>}
                                        </dd>
                                        <dt>Enlace</dt><dd className="font-mono text-xs">/reservar/{r.slug}</dd>
                                    </dl>
                                </div>

                                {r.descripcion && <p className="mt-4 text-sm" style={{ color: 'var(--fa-muted)' }}>{r.descripcion}</p>}
                                {estado === 'rechazada' && r.motivo_rechazo && (
                                    <p className="mt-4 rounded-lg px-4 py-3 text-sm" style={{ background: 'var(--fa-danger-soft)', color: 'var(--fa-danger)' }}>
                                        <strong>Motivo del rechazo:</strong> {r.motivo_rechazo}
                                    </p>
                                )}
                            </article>
                        ))}
                    </div>
                ) : (
                    <section className="fd-panel">
                        <EmptyState
                            title={estado === 'pendiente' ? 'No hay solicitudes pendientes' : estado === 'aprobada' ? 'Aún no hay prestadores aprobados' : 'No hay solicitudes rechazadas'}
                            text={estado === 'pendiente' ? 'Cuando un consultor o una empresa se registre, aparecerá aquí para que lo revises.' : 'Las solicitudes revisadas aparecerán aquí.'}
                        />
                    </section>
                )}
            </div>

            {rejecting && <RejectDialog request={rejecting} onClose={() => setRejecting(null)} />}
        </AdminLayout>
    );
}

function RejectDialog({ request: r, onClose }) {
    const { data, setData, post, processing, errors } = useForm({ motivo: '' });
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const submit = (e) => {
        e.preventDefault();
        post(route('superadmin.requests.reject', r.id), { preserveScroll: true, onSuccess: onClose });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,.45)' }} onClick={onClose}>
            <form onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="rq-reject-title" className="fd-panel w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
                <h2 id="rq-reject-title" className="text-base font-semibold">¿Rechazar la solicitud de {r.nombre}?</h2>
                <p className="mt-2 text-sm" style={{ color: 'var(--fa-muted)' }}>Le enviaremos este motivo por correo para que pueda corregir sus datos.</p>
                <label className="mt-4 block">
                    <span className="mb-1.5 block text-sm font-medium">Motivo</span>
                    <textarea autoFocus rows={4} className="rq-input" value={data.motivo} onChange={(e) => setData('motivo', e.target.value)}
                        placeholder="Ej: El NIT no coincide con la razón social registrada." aria-invalid={!!errors.motivo} />
                    {errors.motivo && <span className="mt-1 block text-xs" style={{ color: 'var(--fa-danger)' }}>{errors.motivo}</span>}
                </label>
                <div className="mt-6 flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="fd-btn fd-btn-secondary">Volver</button>
                    <button type="submit" disabled={processing} className="fd-btn" style={{ background: 'var(--fa-danger)', color: '#fff' }}>
                        {processing ? 'Rechazando…' : 'Rechazar y notificar'}
                    </button>
                </div>
            </form>
        </div>
    );
}
