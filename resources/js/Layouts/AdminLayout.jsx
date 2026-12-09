import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { ADMIN_DARK_BRIDGE_CSS } from './adminDarkBridge';

/*
 * Barra lateral azul marino (ancla de marca en ambos temas) + área de contenido.
 * `themed`: modo claro/oscuro con los tokens --fa-*. Las pantallas escritas con clases
 * fijas de Tailwind se traducen al modo oscuro con adminDarkBridge.js.
 */
const ADMIN_CSS = `
.fa-shell {
    --fa-bg:#f4f6fa; --fa-surface:#ffffff; --fa-surface-2:#f8fafc; --fa-border:#e3e8f0;
    --fa-text:#0e1a2b; --fa-muted:#526179; --fa-faint:#7d8ca3;
    --fa-accent:#2563eb; --fa-accent-hover:#1d4ed8; --fa-accent-soft:#eaf1fe; --fa-accent-text:#1d4ed8;
    --fa-teal:#0f766e;
    --fa-ok:#047857; --fa-ok-soft:#e7f7ef; --fa-warn:#b45309; --fa-warn-soft:#fdf3e2;
    --fa-danger:#b91c1c; --fa-danger-soft:#fdecec; --fa-info:#1d4ed8; --fa-info-soft:#eaf1fe;
    --fa-neutral-soft:#eef1f5;
    color-scheme: light;
}
.fa-dark-vars {
    --fa-bg:#000000; --fa-surface:#0c0c0e; --fa-surface-2:#151518; --fa-border:#26262b;
    --fa-text:#ededf0; --fa-muted:#a3a3ad; --fa-faint:#7a7a85;
    --fa-accent:#3b82f6; --fa-accent-hover:#60a5fa; --fa-accent-soft:rgba(59,130,246,.14); --fa-accent-text:#93c5fd;
    --fa-teal:#2dd4bf;
    --fa-ok:#34d399; --fa-ok-soft:rgba(52,211,153,.12); --fa-warn:#fbbf24; --fa-warn-soft:rgba(251,191,36,.12);
    --fa-danger:#f87171; --fa-danger-soft:rgba(248,113,113,.12); --fa-info:#93c5fd; --fa-info-soft:rgba(59,130,246,.14);
    --fa-neutral-soft:rgba(255,255,255,.08);
    color-scheme: dark;
}
.fa-dark-vars .fa-side, .fa-dark-vars .fa-topbar { background:#000; border-color:#1c1c20; }
.fa-dark-vars .fa-side-sep { background:#1c1c20; }
.fa-dark-vars .fa-side nav { scrollbar-color:#2a2a30 transparent; }
.fa-dark-vars .fa-side nav::-webkit-scrollbar-thumb { background:#2a2a30; }
.fa-dark-vars .fa-side .border-\\[\\#1b3050\\] { border-color:#26262b; }
.fa-dark-vars .fa-side .border-\\[\\#12233d\\] { border-color:#1c1c20; }
.fa-main { background: var(--fa-bg); color: var(--fa-text); }
/* Avisos del panel: toman el tono del tema, así no quedan como cajas claras en modo oscuro */
.fa-notice { --n:var(--fa-info); --n-soft:var(--fa-info-soft); background:var(--n-soft); color:var(--fa-text); border:1px solid color-mix(in srgb, var(--n) 30%, transparent); }
.fa-notice svg { color:var(--n); }
.fa-notice[data-tone="ok"] { --n:var(--fa-ok); --n-soft:var(--fa-ok-soft); }
.fa-notice[data-tone="warn"] { --n:var(--fa-warn); --n-soft:var(--fa-warn-soft); }
.fa-notice[data-tone="danger"] { --n:var(--fa-danger); --n-soft:var(--fa-danger-soft); }
.fa-notice-btn { background:var(--n); color:var(--fa-surface); transition:filter .15s ease; }
.fa-notice-btn:hover { filter:brightness(1.1); }
.fa-notice-btn:focus-visible { outline:2px solid var(--n); outline-offset:2px; }
.fa-main ::selection { background: rgba(45,212,191,.28); }
.fa-main * { scrollbar-width:thin; scrollbar-color:var(--fa-border) transparent; }
.fa-main *::-webkit-scrollbar { width:8px; height:8px; }
.fa-main *::-webkit-scrollbar-thumb { background:var(--fa-border); border-radius:4px; }
.fa-main *::-webkit-scrollbar-track { background:transparent; }

.fa-side { background:#071426; color:#c9d5e6; border-right:1px solid #12233d; }
.fa-side nav { scrollbar-width:thin; scrollbar-color:#1f3452 transparent; }
.fa-side nav::-webkit-scrollbar { width:6px; }
.fa-side nav::-webkit-scrollbar-thumb { background:#1f3452; border-radius:3px; }
.fa-side nav::-webkit-scrollbar-track { background:transparent; }
.fa-side-sep { height:1px; background:#12233d; margin:0 16px; }
.fa-side-label { color:#7b8fae; font-size:11px; font-weight:600; letter-spacing:.06em; text-transform:uppercase; }
.fa-nav-link { color:#b3c1d6; transition:background-color .18s ease, color .18s ease; }
.fa-nav-link:hover { background:rgba(255,255,255,.05); color:#fff; }
.fa-nav-link[aria-current="page"] { background:rgba(37,99,235,.22); color:#fff; }
.fa-nav-link[aria-current="page"] .fa-nav-icon { color:#2dd4bf; }
.fa-nav-icon { color:#6f84a3; transition:color .18s ease; }
.fa-nav-link:hover .fa-nav-icon { color:#c9d5e6; }
.fa-side-btn { color:#8fa2bd; transition:background-color .18s ease, color .18s ease; }
.fa-side-btn:hover { background:rgba(255,255,255,.05); color:#fff; }
.fa-side-btn.is-danger:hover { background:rgba(248,113,113,.12); color:#fca5a5; }
.fa-side :focus-visible, .fa-main :focus-visible { outline:2px solid #2dd4bf; outline-offset:2px; }

.fa-topbar { background:#071426; color:#fff; border-bottom:1px solid #12233d; }

/* Cambio de tema: el nuevo tema se revela con un círculo (ver toggleTheme) en lugar del fundido por defecto */
::view-transition-old(root), ::view-transition-new(root) { animation:none; mix-blend-mode:normal; }

@media (prefers-reduced-motion: reduce) {
    .fa-nav-link, .fa-nav-icon, .fa-side-btn { transition:none; }
}
`;

function readTheme() {
    if (typeof window === 'undefined') return 'light';
    try {
        const stored = localStorage.getItem('fn-theme');
        if (stored === 'light' || stored === 'dark') return stored;
    } catch { /* almacenamiento bloqueado */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function AdminLayout({ children, currentRoute, themed = true }) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;
    const org = auth?.organization;
    const role = user?.rol;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [theme, setTheme] = useState(readTheme);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        try { localStorage.setItem('fn-theme', theme); } catch { /* almacenamiento bloqueado */ }
    }, [theme]);

    // Cambio de tema con un círculo que se expande desde el botón (View Transitions API).
    // Sin soporte o con movimiento reducido, el cambio es inmediato.
    const toggleTheme = (event) => {
        const next = theme === 'dark' ? 'light' : 'dark';
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!document.startViewTransition || reduce) { setTheme(next); return; }

        const rect = event.currentTarget.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

        const transition = document.startViewTransition(() => flushSync(() => setTheme(next)));
        transition.ready.then(() => {
            document.documentElement.animate(
                { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' },
            );
        });
    };

    const dark = themed && theme === 'dark';
    const initial = user?.nombre ? user.nombre.charAt(0).toUpperCase() : 'A';
    const handleLogout = () => router.post(route('logout'));

    const navGroups = getNavGroups(role, !!user?.es_profesional, usePage().props.pendingRequests ?? 0);
    const roleLabel = { superadmin: 'Superadmin', admin: 'Administrador', professional: 'Consultor', client: 'Cliente' }[role] || 'Usuario';

    const Sidebar = () => (
        <aside className="fa-side flex h-full w-64 flex-shrink-0 flex-col">
            <div className="px-5 pb-5 pt-6">
                <div className="flex items-center gap-3">
                    <div
                        className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-sm font-semibold text-white"
                        style={{ background: org?.color_primario || '#2563EB' }}
                        aria-hidden="true"
                    >
                        {org?.nombre ? org.nombre.charAt(0).toUpperCase() : 'F'}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold leading-tight text-white">
                            {org?.nombre || 'Fincconect'}
                        </p>
                        <p className="mt-0.5 text-xs text-[#7f93b1]">{roleLabel}</p>
                    </div>
                </div>

                {org?.slug && (role === 'admin' || role === 'superadmin') && (org.estado_aprobacion ?? 'aprobada') === 'aprobada' && (
                    <a
                        href={route('booking.show', org.slug)}
                        target="_blank"
                        rel="noreferrer"
                        className="fa-side-btn mt-4 flex items-center gap-2 rounded-lg border border-[#1b3050] px-3 py-2 text-xs"
                    >
                        <ExternalIcon className="h-3.5 w-3.5 flex-shrink-0" />
                        <span className="flex-shrink-0">Página de reservas</span>
                        <span className="ml-auto min-w-0 truncate font-mono text-[11px] text-[#5f7392]">/{org.slug}</span>
                    </a>
                )}
            </div>

            <div className="fa-side-sep" />

            <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Navegación principal">
                {navGroups.map((group) => (
                    <div key={group.section} className="mb-5">
                        <p className="fa-side-label mb-2 px-3">{group.section}</p>
                        {group.items.map((item) => {
                            const active = currentRoute === item.href;
                            return (
                                <Link
                                    key={item.label}
                                    href={route(item.href)}
                                    aria-current={active ? 'page' : undefined}
                                    className="fa-nav-link mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium"
                                >
                                    <item.icon className="fa-nav-icon h-4 w-4 flex-shrink-0" />
                                    {item.label}
                                    {item.badge > 0 && (
                                        <span className="ml-auto rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold leading-none text-[#0b1426]" aria-label={`${item.badge} pendientes`}>{item.badge}</span>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>

            <div className="border-t border-[#12233d] p-3">
                <div className="flex items-center gap-2 px-3 pb-3 pt-1">
                    <span className="text-[11px] text-[#7b8fae]">Hecho con</span>
                    <img src="/imagenes/email/logo-blanco.png" alt="Fincconect" className="h-auto w-[92px] opacity-80" />
                </div>
                {user && (
                    <div className="mb-2 flex items-center gap-2.5 px-2 py-2">
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-semibold text-white" aria-hidden="true">
                            {initial}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-white">{user.nombre}</p>
                            <p className="truncate text-xs text-[#7f93b1]">{user.email}</p>
                        </div>
                    </div>
                )}
                {themed && (
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="fa-side-btn flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm"
                    >
                        {theme === 'dark' ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
                        {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
                    </button>
                )}
                <Link href={route('profile.edit')} className="fa-side-btn flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm">
                    <ProfileIcon className="h-4 w-4" /> Mi perfil
                </Link>
                <button type="button" onClick={handleLogout} className="fa-side-btn is-danger flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm">
                    <LogoutIcon className="h-4 w-4" /> Cerrar sesión
                </button>
            </div>
        </aside>
    );

    return (
        // app.css bloquea el scroll de html/body (lo necesita la landing): el panel usa su propio contenedor
        <div className={`fa-shell flex h-[100dvh] overflow-hidden font-sans ${dark ? 'fa-dark-vars' : ''}`}>
            <style dangerouslySetInnerHTML={{ __html: ADMIN_CSS + ADMIN_DARK_BRIDGE_CSS }} />

            <div className="hidden h-full lg:flex">
                <Sidebar />
            </div>

            {mobileOpen && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div className="absolute inset-0 bg-[#040b16]/60" onClick={() => setMobileOpen(false)} />
                    <div className="absolute inset-y-0 left-0 z-50">
                        <Sidebar />
                    </div>
                </div>
            )}

            <main className={`flex min-w-0 flex-1 flex-col overflow-y-auto ${themed ? 'fa-main' : 'bg-gray-50'}`}>
                <div className="fa-topbar sticky top-0 z-30 flex items-center gap-3 px-4 py-3 lg:hidden">
                    <button
                        type="button"
                        onClick={() => setMobileOpen(true)}
                        aria-label="Abrir menú"
                        className="rounded-lg p-1.5 text-[#c9d5e6] hover:bg-white/10"
                    >
                        <MenuIcon className="h-5 w-5" />
                    </button>
                    <span className="truncate text-sm font-semibold">{org?.nombre || 'Fincconect'}</span>
                </div>

                {org?.estado_aprobacion === 'pendiente' && role === 'admin' && (
                    <div role="status" className="fa-notice mx-6 mt-5 flex items-start gap-2.5 rounded-lg px-4 py-3 text-sm" data-tone="warn">
                        <AlertIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
                        <span>
                            <strong className="font-semibold">Tu cuenta está pendiente de verificación.</strong> Ya puedes crear tus servicios, tu disponibilidad y agendar citas;
                            nada de esto será público para los clientes hasta que Fincconect verifique tu cuenta.
                        </span>
                    </div>
                )}
                {org?.estado_aprobacion === 'rechazada' && role === 'admin' && (
                    <div role="alert" className="fa-notice mx-6 mt-5 flex flex-wrap items-start gap-x-2.5 gap-y-3 rounded-lg px-4 py-3 text-sm" data-tone="danger">
                        <AlertIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
                        <span className="min-w-0 flex-1">
                            <strong className="font-semibold">Tu solicitud no fue aprobada.</strong>
                            {org.motivo_rechazo ? ` Motivo: ${org.motivo_rechazo}` : ''} Corrige lo indicado y pide una nueva revisión.
                        </span>
                        <button type="button" onClick={() => router.post(route('admin.account.resubmit'), {}, { preserveScroll: true })}
                            className="fa-notice-btn rounded-md px-3 py-1.5 text-xs font-semibold">
                            Ya corregí, revisar de nuevo
                        </button>
                    </div>
                )}
                {flash?.success && (
                    <div role="status" className="fa-notice mx-6 mt-5 flex items-center gap-2.5 rounded-lg px-4 py-3 text-sm" data-tone="ok">
                        <CheckIcon className="h-4 w-4 flex-shrink-0" />
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div role="alert" className="fa-notice mx-6 mt-5 flex items-center gap-2.5 rounded-lg px-4 py-3 text-sm" data-tone="danger">
                        <AlertIcon className="h-4 w-4 flex-shrink-0" />
                        {flash.error}
                    </div>
                )}

                {children}
            </main>
        </div>
    );
}

function getNavGroups(role, esProfesional = false, pending = 0) {
    if (role === 'superadmin') {
        return [
            {
                section: 'Plataforma',
                items: [
                    { label: 'Dashboard', href: 'dashboard', icon: GridIcon },
                    { label: 'Solicitudes', href: 'superadmin.requests.index', icon: InboxIcon, badge: pending },
                    { label: 'Organizaciones', href: 'superadmin.organizations.index', icon: BuildingIcon },
                    { label: 'Planes SaaS', href: 'superadmin.plans.index', icon: StarIcon },
                ],
            },
            { section: 'Global', items: [{ label: 'Usuarios', href: 'admin.users.index', icon: UsersIcon }] },
        ];
    }
    if (role === 'professional') {
        return [
            {
                section: 'Mi trabajo',
                items: [
                    { label: 'Agenda', href: 'professional.agenda', icon: CalendarIcon },
                    { label: 'Mi disponibilidad', href: 'professional.availability', icon: ClockIcon },
                ],
            },
        ];
    }
    if (role === 'client') {
        return [{
            section: 'Mis citas',
            items: [
                { label: 'Explorar consultoras', href: 'client.explore', icon: SearchIcon },
                { label: 'Mis reservas', href: 'client.appointments', icon: CalendarIcon },
            ],
        }];
    }
    // El consultor independiente es admin y profesional a la vez: también ve su agenda
    const ownWork = esProfesional ? [{
        section: 'Mi trabajo',
        items: [
            { label: 'Mi agenda', href: 'professional.agenda', icon: CalendarIcon },
            { label: 'Mi disponibilidad', href: 'professional.availability', icon: ClockIcon },
        ],
    }] : [];
    return [
        {
            section: 'Principal',
            items: [
                { label: 'Dashboard', href: 'dashboard', icon: GridIcon },
                { label: 'Citas', href: 'admin.appointments.index', icon: CalendarIcon },
                { label: 'Calendario', href: 'admin.appointments.calendar', icon: GridCalIcon },
            ],
        },
        {
            section: 'Consultoría',
            items: [
                { label: 'Profesionales', href: 'admin.professionals.index', icon: BadgeIcon },
                { label: 'Desempeño', href: 'admin.performance.index', icon: ChartIcon },
                { label: 'Servicios', href: 'admin.services.index', icon: BriefcaseIcon },
                { label: 'Clientes', href: 'admin.clients.index', icon: UsersIcon },
                { label: 'Disponibilidad', href: 'admin.availability.index', icon: ClockIcon },
            ],
        },
        {
            section: 'Administración',
            items: [
                { label: 'Usuarios', href: 'admin.users.index', icon: ShieldIcon },
                { label: 'Actividad', href: 'admin.activity.index', icon: HistoryIcon },
            ],
        },
        ...ownWork,
    ];
}

/* ── Iconos (trazo 1.75, mismo estilo) ── */
const Svg = ({ className, children, strokeWidth = 1.75 }) => (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
        {children}
    </svg>
);
function GridIcon({ className }) { return <Svg className={className}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></Svg>; }
function BuildingIcon({ className }) { return <Svg className={className}><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v8h20v-8a2 2 0 0 0-2-2h-2" /></Svg>; }
function StarIcon({ className }) { return <Svg className={className}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></Svg>; }
function CalendarIcon({ className }) { return <Svg className={className}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></Svg>; }
function GridCalIcon({ className }) { return <Svg className={className}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" /></Svg>; }
function BadgeIcon({ className }) { return <Svg className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><polyline points="16 11 18 13 22 9" /></Svg>; }
function BriefcaseIcon({ className }) { return <Svg className={className}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></Svg>; }
function HistoryIcon({ className }) { return <Svg className={className}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></Svg>; }
function InboxIcon({ className }) { return <Svg className={className}><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></Svg>; }
function SearchIcon({ className }) { return <Svg className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>; }
function ChartIcon({ className }) { return <Svg className={className}><path d="M3 3v18h18" /><path d="M7 16v-4M12 16V8M17 16v-7" /></Svg>; }
function ClockIcon({ className }) { return <Svg className={className}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></Svg>; }
function UsersIcon({ className }) { return <Svg className={className}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></Svg>; }
function ShieldIcon({ className }) { return <Svg className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></Svg>; }
function ExternalIcon({ className }) { return <Svg className={className} strokeWidth={2}><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></Svg>; }
function ProfileIcon({ className }) { return <Svg className={className}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></Svg>; }
function LogoutIcon({ className }) { return <Svg className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></Svg>; }
function SunIcon({ className }) { return <Svg className={className}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></Svg>; }
function MoonIcon({ className }) { return <Svg className={className}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></Svg>; }
function CheckIcon({ className }) { return <Svg className={className} strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></Svg>; }
function AlertIcon({ className }) { return <Svg className={className} strokeWidth={2}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></Svg>; }
function MenuIcon({ className }) { return <Svg className={className} strokeWidth={2}><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></Svg>; }
