import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DASH_CSS, fmt, capitalize, PageHeader, MetricStrip, Panel, Pill, EmptyState, PlusIcon, BookingLinkPanel, parseDate, TONES, STATUS_NOW, statusDetail } from '@/Components/Admin/DashboardKit';
import PlatformCharts from '@/Components/Admin/PlatformCharts';

export default function Dashboard({ role, health, metrics, insights }) {
    const { auth } = usePage().props;
    const firstName = auth?.user?.nombre?.split(' ')[0] ?? 'Usuario';

    if (role === 'superadmin') {
        const k = health?.kpis ?? {};
        return (
            <AdminLayout currentRoute="dashboard" themed>
                <Head title="Dashboard global" />
                <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />
                <div className="fd-page mx-auto w-full max-w-7xl px-5 py-7 lg:px-10 lg:py-10">
                    <PageHeader
                        title={`Hola, ${firstName}`}
                        subtitle={`${capitalize(fmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' }))} · Estado de la plataforma`}
                        actions={
                            <>
                                <Link href={route('superadmin.plans.index')} className="fd-btn fd-btn-secondary">Planes</Link>
                                <Link href={route('superadmin.organizations.create')} className="fd-btn fd-btn-primary fd-cta">
                                    <PlusIcon className="h-4 w-4" /> Nueva organización
                                </Link>
                            </>
                        }
                    />

                    {metrics && <div className="fd-own-motion"><PlatformCharts metrics={metrics} /></div>}

                    <MetricStrip
                        items={[
                            { label: 'Organizaciones activas', value: k.activeOrgs ?? 0, emphasis: true },
                            { label: 'Ingreso mensual', value: k.mrr ?? 0, prefix: 'US$ ' },
                            { label: 'Usuarios', value: k.users ?? 0 },
                            { label: 'Citas este mes', value: k.appointmentsMonth ?? 0 },
                            { label: 'Cerca del límite', value: k.nearLimit ?? 0, tone: k.nearLimit ? 'var(--fa-warn)' : undefined },
                            { label: 'Sin actividad', value: k.dormant ?? 0, tone: k.dormant ? 'var(--fa-danger)' : undefined },
                        ]}
                    />

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                        <OrgHealthPanel className="lg:col-span-3" organizations={health?.organizations ?? []} />
                        <div className="fd-stack flex flex-col gap-6 lg:col-span-2">
                            <PlatformAttentionPanel items={health?.attention ?? []} />
                        </div>
                    </div>

                </div>
            </AdminLayout>
        );
    }

    const org = auth?.organization;
    const today = capitalize(fmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' }));
    const k = insights?.kpis ?? {};

    return (
        <AdminLayout currentRoute="dashboard" themed>
            <Head title="Dashboard" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />
            <div className="fd-page mx-auto w-full max-w-7xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title={`Hola, ${firstName}`}
                    subtitle={org?.nombre ? `${today} · ${org.nombre}` : today}
                    actions={
                        <>
                            <Link href={route('admin.professionals.index')} className="fd-btn fd-btn-secondary">Ver equipo</Link>
                            <Link href={route('admin.professionals.create')} className="fd-btn fd-btn-primary fd-cta">
                                <PlusIcon className="h-4 w-4" /> Agregar consultor
                            </Link>
                        </>
                    }
                />

                <MetricStrip
                    items={[
                        { label: 'Consultores activos', value: k.professionals ?? 0, emphasis: true },
                        { label: 'Ocupación esta semana', value: k.occupancy ?? null, suffix: '%' },
                        { label: 'Citas del equipo hoy', value: k.today ?? 0 },
                        { label: 'Citas sin cerrar', value: k.unclosed ?? 0, tone: k.unclosed ? 'var(--fa-warn)' : undefined },
                        { label: 'Asistencia del mes', value: k.attendance ?? null, suffix: '%' },
                        { label: 'Sin horario', value: k.noSchedule ?? 0, tone: k.noSchedule ? 'var(--fa-danger)' : undefined },
                    ]}
                />

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                    <TeamTodayPanel className="lg:col-span-3" team={insights?.team ?? []} />
                    <div className="fd-stack flex flex-col gap-6 lg:col-span-2">
                        <AttentionPanel items={insights?.attention ?? []} />
                        {org?.slug && <BookingLinkPanel url={route('booking.show', org.slug)} />}
                    </div>
                </div>

                {insights && (
                    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
                        <TrendPanel className="lg:col-span-3" trend={insights.trend} />
                        <TopServicesPanel className="lg:col-span-2" services={insights.topServices} />
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}


const hours = (min) => {
    const h = min / 60;
    return Number.isInteger(h) ? `${h} h` : `${h.toFixed(1).replace('.', ',')} h`;
};
const shortDate = (ymd) => capitalize(fmt(parseDate(ymd), { day: 'numeric', month: 'short' }).replace('.', ''));

// Reservas creadas por día en los últimos 30 días
function TrendPanel({ trend, className }) {
    const total = trend.reduce((sum, d) => sum + d.count, 0);
    const lastWeek = trend.slice(-7).reduce((sum, d) => sum + d.count, 0);
    const prevWeek = trend.slice(-14, -7).reduce((sum, d) => sum + d.count, 0);
    const delta = lastWeek - prevWeek;

    return (
        <Panel className={className} title="Reservas de los últimos 30 días"
            action={<span className="text-xs" style={{ color: 'var(--fa-muted)' }}>
                <span className="fd-num font-semibold" style={{ color: 'var(--fa-text)' }}>{total}</span> en total
                {' · '}
                <span style={{ color: delta > 0 ? 'var(--fa-ok)' : delta < 0 ? 'var(--fa-danger)' : 'var(--fa-muted)' }}>
                    {delta > 0 ? '+' : ''}{delta} vs. semana anterior
                </span>
            </span>}>
            <div className="h-56 px-2 pb-3 pt-4">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trend} margin={{ top: 4, right: 12, bottom: 0, left: -18 }}>
                        <defs>
                            <linearGradient id="fd-trend-fill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="var(--fa-accent)" stopOpacity={0.28} />
                                <stop offset="100%" stopColor="var(--fa-accent)" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} stroke="var(--fa-border)" />
                        <XAxis dataKey="date" tickFormatter={shortDate} interval={6} tickLine={false} axisLine={false}
                            tick={{ fill: 'var(--fa-faint)', fontSize: 11 }} />
                        <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40}
                            tick={{ fill: 'var(--fa-faint)', fontSize: 11 }} />
                        <Tooltip
                            cursor={{ stroke: 'var(--fa-faint)', strokeDasharray: '3 3' }}
                            content={({ active, payload }) => active && payload?.length ? (
                                <div className="rounded-lg px-3 py-2 text-xs" style={{ background: 'var(--fa-surface)', border: '1px solid var(--fa-border)', boxShadow: '0 8px 24px rgba(0,0,0,.18)', color: 'var(--fa-text)' }}>
                                    <p className="font-semibold">{capitalize(fmt(parseDate(payload[0].payload.date), { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
                                    <p className="mt-0.5" style={{ color: 'var(--fa-muted)' }}>{payload[0].value} {payload[0].value === 1 ? 'reserva' : 'reservas'}</p>
                                </div>
                            ) : null}
                        />
                        <Area type="monotone" dataKey="count" stroke="var(--fa-accent)" strokeWidth={2} fill="url(#fd-trend-fill)"
                            activeDot={{ r: 4, stroke: 'var(--fa-surface)', strokeWidth: 2 }} animationDuration={900} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </Panel>
    );
}

// Servicios con más citas este mes
function TopServicesPanel({ services, className }) {
    const max = Math.max(...services.map((s) => s.count), 1);
    return (
        <Panel className={className} title="Servicios más reservados"
            action={<span className="text-xs" style={{ color: 'var(--fa-muted)' }}>Este mes</span>}>
            {services.length ? (
                <ul className="fd-cascade space-y-4 px-5 py-5">
                    {services.map((s) => (
                        <li key={s.name}>
                            <div className="mb-1.5 flex items-baseline justify-between gap-3">
                                <span className="truncate text-sm font-medium">{s.name}</span>
                                <span className="fd-num flex-shrink-0 text-xs" style={{ color: 'var(--fa-muted)' }}>{s.count} {s.count === 1 ? 'cita' : 'citas'}</span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full" style={{ background: 'var(--fa-neutral-soft)' }}>
                                <div className="fd-hbar h-full rounded-full" style={{ width: `${(s.count / max) * 100}%`, background: 'var(--fa-accent)' }} />
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState title="Sin reservas este mes" text="Cuando entren citas verás qué servicios piden más tus clientes." />
            )}
        </Panel>
    );
}

// Panel principal: qué está haciendo cada miembro del equipo y cómo va su semana
function TeamTodayPanel({ team, className }) {
    return (
        <Panel className={className} title="Tu equipo hoy"
            action={<Link href={route('admin.availability.index')} className="fd-link">Gestionar horarios</Link>}>
            {team.length ? (
                <div className="fd-rows">
                    {team.map((m) => {
                        const s = STATUS_NOW[m.status] ?? STATUS_NOW.off;
                        const occupancy = m.openMinutes ? Math.min(100, Math.round((m.bookedMinutes / m.openMinutes) * 100)) : 0;
                        return (
                            <Link key={m.id} href={route('admin.professionals.show', m.id)}
                                className="fd-row flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 sm:flex-nowrap">
                                <div className="relative flex-shrink-0">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold"
                                        style={{ background: 'var(--fa-accent-soft)', color: 'var(--fa-accent-text)' }} aria-hidden="true">
                                        {m.name.charAt(0)}
                                    </div>
                                    <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ${m.status === 'in_session' ? 'fd-live' : ''}`}
                                        style={{ background: s.dot, border: '2px solid var(--fa-surface)', color: s.dot }} aria-hidden="true" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="truncate text-sm font-medium">{m.name}</p>
                                        <Pill tone={s.tone}>{s.label}</Pill>
                                        {m.unclosed > 0 && <Pill tone="warn">{m.unclosed} sin cerrar</Pill>}
                                    </div>
                                    <p className="mt-0.5 truncate text-xs" style={{ color: 'var(--fa-muted)' }}>{statusDetail(m)}</p>
                                </div>
                                <div className="w-full sm:w-44">
                                    <div className="mb-1 flex items-baseline justify-between text-xs">
                                        <span style={{ color: 'var(--fa-muted)' }}>Semana</span>
                                        <span className="fd-num" style={{ color: 'var(--fa-text)' }}>
                                            {m.openMinutes ? `${occupancy}% · ${m.weekCount} ${m.weekCount === 1 ? 'cita' : 'citas'}` : '—'}
                                        </span>
                                    </div>
                                    <div className="h-1.5 overflow-hidden rounded-full" style={{ background: 'var(--fa-neutral-soft)' }}
                                        title={m.openMinutes ? `${hours(m.bookedMinutes)} reservadas de ${hours(m.openMinutes)} abiertas` : 'Sin horas abiertas'}>
                                        <div className="fd-hbar h-full rounded-full" style={{ width: `${occupancy}%`, background: 'var(--fa-accent)' }} />
                                    </div>
                                </div>
                                <div className="hidden w-14 text-right sm:block">
                                    <p className="fd-num text-lg font-semibold leading-none">{m.todayCount}</p>
                                    <p className="mt-1 text-[11px]" style={{ color: 'var(--fa-faint)' }}>hoy</p>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            ) : (
                <EmptyState title="Aún no tienes consultores activos" text="Agrega a tu equipo para empezar a recibir reservas."
                    action={<Link href={route('admin.professionals.create')} className="fd-link">Agregar consultor</Link>} />
            )}
        </Panel>
    );
}

// Pendientes del admin: cada aviso lleva a donde se resuelve
function AttentionPanel({ items }) {
    const target = (item) => ({
        unclosed: route('admin.appointments.index', { estado: 'sin_cerrar', profesional_id: item.professionalId }),
        no_schedule: route('admin.professionals.show', { professional: item.professionalId, tab: 'disponibilidad' }),
        unlinked: route('admin.professionals.create'),
    }[item.type]);
    const action = { unclosed: 'Revisar citas', no_schedule: 'Abrir horario', unlinked: 'Crear perfil' };

    return (
        <Panel title="Requiere tu atención"
            action={items.length > 0 && <span className="fd-num text-xs font-medium" style={{ color: 'var(--fa-warn)' }}>{items.length}</span>}>
            {items.length ? (
                <div className="fd-rows">
                    {items.map((item, i) => (
                        <div key={i} className="flex items-start gap-3 px-5 py-3.5">
                            <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full" style={{ background: TONES[item.tone]?.[1] ?? 'var(--fa-muted)' }} aria-hidden="true" />
                            <div className="min-w-0 flex-1">
                                <p className="text-sm">{item.text}</p>
                                <Link href={target(item)} className="fd-link mt-1 inline-block">{action[item.type]}</Link>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <EmptyState title="Todo en orden" text="Tu equipo tiene horario y no hay citas pendientes por cerrar." />
            )}
        </Panel>
    );
}

// ── Superadmin ──
const ORG_STATUS = {
    limit: { label: 'Al límite', tone: 'danger' },
    near: { label: 'Cerca del límite', tone: 'warn' },
    setup: { label: 'Sin configurar', tone: 'info' },
    dormant: { label: 'Sin actividad', tone: 'neutral' },
    inactive: { label: 'Inactiva', tone: 'neutral' },
    ok: { label: 'Al día', tone: 'ok' },
};

const relativeTime = (iso) => {
    if (!iso) return 'Sin reservas aún';
    const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
    if (days <= 0) return 'Hoy';
    if (days === 1) return 'Ayer';
    if (days < 30) return `Hace ${days} días`;
    const months = Math.floor(days / 30);
    return `Hace ${months} ${months === 1 ? 'mes' : 'meses'}`;
};

function UsageBar({ label, usage }) {
    const pct = usage.pct ?? 0;
    const color = pct >= 100 ? 'var(--fa-danger)' : pct >= 75 ? 'var(--fa-warn)' : 'var(--fa-accent)';
    return (
        <div title={usage.max ? `${usage.used} de ${usage.max} ${label}` : `${usage.used} ${label} (sin límite)`}>
            <div className="mb-1 flex items-baseline justify-between gap-2 text-[11px]">
                <span style={{ color: 'var(--fa-muted)' }}>{capitalize(label)}</span>
                <span className="fd-num" style={{ color: pct >= 75 ? color : 'var(--fa-text)' }}>{usage.used}{usage.max ? `/${usage.max}` : ''}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full" style={{ background: 'var(--fa-neutral-soft)' }}>
                <div className="fd-hbar h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, background: color }} />
            </div>
        </div>
    );
}

// Cada organización con su uso frente a los límites del plan, ordenadas por urgencia
const ORGS_SHOWN = 8;

function OrgHealthPanel({ organizations, className }) {
    const hidden = organizations.length - ORGS_SHOWN;
    return (
        <Panel className={className} title="Salud de las organizaciones"
            action={<Link href={route('superadmin.organizations.index')} className="fd-link">Ver todas</Link>}>
            {organizations.length ? (
                <div className="fd-rows">
                    {organizations.slice(0, ORGS_SHOWN).map((o) => {
                        const s = ORG_STATUS[o.status] ?? ORG_STATUS.ok;
                        return (
                            <Link key={o.id} href={route('superadmin.organizations.edit', o.id)}
                                className="fd-row flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4 lg:flex-nowrap">
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-white"
                                        style={{ background: o.color || '#2563EB', opacity: o.active ? 1 : 0.5 }} aria-hidden="true">
                                        {o.name.charAt(0)}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="truncate text-sm font-medium">{o.name}</p>
                                            {o.isNew && <Pill tone="info">Nueva</Pill>}
                                        </div>
                                        <p className="truncate text-xs" style={{ color: 'var(--fa-faint)' }}>
                                            {o.plan ?? 'Sin plan'} · {relativeTime(o.lastActivity)}
                                        </p>
                                    </div>
                                </div>
                                <div className="grid w-full grid-cols-2 gap-4 sm:w-64 lg:w-56">
                                    <UsageBar label="consultores" usage={o.usage.professionals} />
                                    <UsageBar label="citas/mes" usage={o.usage.appointments} />
                                </div>
                                <div className="w-32 flex-shrink-0 text-right">
                                    <Pill tone={s.tone}>{s.label}</Pill>
                                </div>
                            </Link>
                        );
                    })}
                    {hidden > 0 && (
                        <div className="px-5 py-3 text-center">
                            <Link href={route('superadmin.organizations.index')} className="fd-link">Ver las {hidden} organizaciones restantes</Link>
                        </div>
                    )}
                </div>
            ) : (
                <EmptyState title="Todavía no hay organizaciones" text="Crea la primera para darle su página de reservas y su panel."
                    action={<Link href={route('superadmin.organizations.create')} className="fd-link">Nueva organización</Link>} />
            )}
        </Panel>
    );
}

function PlatformAttentionPanel({ items }) {
    return (
        <Panel title="Requiere tu atención"
            action={items.length > 0 && <span className="fd-num text-xs font-medium" style={{ color: 'var(--fa-warn)' }}>{items.length}</span>}>
            {items.length ? (
                <div className="fd-rows">
                    {items.map((item, i) => (
                        <div key={i} className="flex items-start gap-3 px-5 py-3.5">
                            <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full" style={{ background: TONES[item.tone]?.[1] ?? 'var(--fa-muted)' }} aria-hidden="true" />
                            <div className="min-w-0 flex-1">
                                <p className="text-sm">{item.text}</p>
                                <Link href={item.href ?? (item.orgId ? route('superadmin.organizations.edit', item.orgId) : route('superadmin.organizations.index'))} className="fd-link mt-1 inline-block">{item.action}</Link>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <EmptyState title="Todo en orden" text="Ninguna organización está cerca de sus límites ni sin actividad." />
            )}
        </Panel>
    );
}
