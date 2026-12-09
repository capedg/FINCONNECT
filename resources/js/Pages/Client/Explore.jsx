import AdminLayout from '@/Layouts/AdminLayout';
import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { DASH_CSS, EmptyState, PageHeader, Pill, Svg } from '@/Components/Admin/DashboardKit';

const PAGE_CSS = `
.ex-input { height:42px; border:1px solid var(--fa-border); border-radius:10px; padding:0 12px 0 38px; font-size:14px; background:var(--fa-surface); color:var(--fa-text); width:100%; }
.ex-input:focus { outline:none; border-color:var(--fa-accent); box-shadow:0 0 0 3px var(--fa-accent-soft); }
.ex-card { display:flex; flex-direction:column; transition:border-color .18s ease, box-shadow .18s ease, transform .18s ease; }
.ex-card:hover { border-color:var(--fa-faint); box-shadow:0 10px 30px -18px rgba(15,27,51,.35); transform:translateY(-2px); }
.ex-svc { display:flex; align-items:baseline; justify-content:space-between; gap:12px; padding:8px 0; border-top:1px solid var(--fa-border); font-size:13px; }
@media (prefers-reduced-motion: reduce) { .ex-card { transition:none; } .ex-card:hover { transform:none; } }
`;

const TIPO = { independiente: 'Independiente', empresa: 'Empresa' };
const MODALIDAD = { virtual: 'Virtual', presencial: 'Presencial', hibrida: 'Virtual o presencial' };
const money = (v) => `$${Number(v).toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;
const norm = (s) => (s ?? '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Explore({ organizations }) {
    const [query, setQuery] = useState('');
    const [tipo, setTipo] = useState('all');

    const counts = useMemo(() => ({
        all: organizations.length,
        independiente: organizations.filter((o) => o.tipo === 'independiente').length,
        empresa: organizations.filter((o) => o.tipo !== 'independiente').length,
    }), [organizations]);

    // La búsqueda ignora tildes y mira nombre, especialidad, ciudad y servicios
    const filtered = useMemo(() => {
        const q = norm(query.trim());
        return organizations
            .filter((o) => tipo === 'all' || (tipo === 'independiente' ? o.tipo === 'independiente' : o.tipo !== 'independiente'))
            .filter((o) => !q || [o.nombre, o.sector, o.ciudad, o.descripcion, ...o.servicios.map((s) => s.nombre)].some((v) => norm(v).includes(q)));
    }, [organizations, query, tipo]);

    return (
        <AdminLayout currentRoute="client.explore">
            <Head title="Explorar consultoras" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS + PAGE_CSS }} />

            <div className="fd-page mx-auto w-full max-w-6xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title="¿Con quién quieres agendar?"
                    subtitle="Consultores independientes y firmas verificadas por Fincconect. Elige uno y reserva en su página."
                />

                <section className="fd-panel mb-6 flex flex-wrap items-center gap-3 p-3" aria-label="Filtros">
                    <div className="relative min-w-[240px] flex-1">
                        <Svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>
                        <input type="search" className="ex-input" placeholder="Busca por servicio, especialidad, ciudad o nombre" aria-label="Buscar"
                            value={query} onChange={(e) => setQuery(e.target.value)} />
                    </div>
                    <div className="fd-seg" role="group" aria-label="Tipo de prestador">
                        {[['all', 'Todos'], ['independiente', 'Independientes'], ['empresa', 'Empresas']].map(([v, l]) => (
                            <button key={v} type="button" aria-pressed={tipo === v} onClick={() => setTipo(v)}>{l} <span className="fd-num opacity-60">{counts[v]}</span></button>
                        ))}
                    </div>
                </section>

                {filtered.length ? (
                    <div className="fd-cascade grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {filtered.map((o) => <OrgCard key={o.id} org={o} />)}
                    </div>
                ) : (
                    <section className="fd-panel">
                        <EmptyState
                            title={organizations.length ? 'Nada coincide con tu búsqueda' : 'Aún no hay consultoras disponibles'}
                            text={organizations.length ? 'Prueba con otra palabra, por ejemplo "impuestos" o el nombre de tu ciudad.' : 'Pronto encontrarás aquí consultores y firmas para agendar.'}
                        />
                    </section>
                )}
            </div>
        </AdminLayout>
    );
}

function OrgCard({ org: o }) {
    const shown = o.servicios.slice(0, 3);
    const more = o.servicios.length - shown.length;
    const from = Math.min(...o.servicios.map((s) => Number(s.precio)));

    return (
        <article className="fd-panel ex-card p-5">
            <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-base font-bold text-white" style={{ background: o.color || '#2563EB' }} aria-hidden="true">
                    {o.nombre.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[15px] font-semibold" title={o.nombre}>{o.nombre}</h2>
                    <p className="mt-0.5 truncate text-xs" style={{ color: 'var(--fa-muted)' }}>
                        {[o.sector, o.ciudad].filter(Boolean).join(' · ') || (o.tipo === 'independiente' ? 'Consultor independiente' : 'Firma consultora')}
                    </p>
                </div>
                <Pill tone={o.tipo === 'independiente' ? 'info' : 'neutral'}>{TIPO[o.tipo] ?? 'Empresa'}</Pill>
            </div>

            {o.descripcion && <p className="mt-3 line-clamp-2 text-sm" style={{ color: 'var(--fa-muted)' }}>{o.descripcion}</p>}

            <div className="mt-4">
                {shown.map((s) => (
                    <div key={s.id} className="ex-svc">
                        <span className="min-w-0">
                            <span className="block truncate font-medium">{s.nombre}</span>
                            <span className="text-xs" style={{ color: 'var(--fa-faint)' }}>{s.duracion_minutos} min · {MODALIDAD[s.modalidad] ?? s.modalidad}</span>
                        </span>
                        <span className="fd-num flex-shrink-0 font-semibold">{money(s.precio)}</span>
                    </div>
                ))}
                {more > 0 && <p className="border-t pt-2 text-xs" style={{ borderColor: 'var(--fa-border)', color: 'var(--fa-muted)' }}>y {more} {more === 1 ? 'servicio más' : 'servicios más'}</p>}
            </div>

            <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                <span className="text-xs" style={{ color: 'var(--fa-muted)' }}>
                    Desde <strong className="fd-num" style={{ color: 'var(--fa-text)' }}>{money(from)}</strong>
                    {o.tipo !== 'independiente' && o.consultores > 0 && <> · {o.consultores} {o.consultores === 1 ? 'consultor' : 'consultores'}</>}
                </span>
                <a href={route('booking.show', o.slug)} className="fd-btn fd-btn-primary">Agendar</a>
            </div>
        </article>
    );
}
