import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import MagicBento from '@/Components/MagicBento';

// Tarjetas de usuario con los efectos de MagicBento (foco, borde luminoso y partículas), sobre los tokens del panel.
const USER_CARDS_CSS = `
.mb-grid { display:grid; gap:24px; grid-template-columns:1fr; }
@media (min-width: 640px) { .mb-grid { grid-template-columns:1fr 1fr; } }
@media (min-width: 1024px) { .mb-grid { grid-template-columns:1fr 1fr 1fr; } }
.mb-card {
    --glow-x:50%; --glow-y:50%; --glow-intensity:0; --glow-radius:300px;
    position:relative; overflow:hidden; padding:24px; border-radius:16px;
    background:var(--fa-surface); border:1px solid var(--fa-border);
    box-shadow:0 1px 2px rgba(15,35,70,.05);
    transition:border-color .3s ease, box-shadow .3s ease;
}
.mb-card:hover { border-color:rgba(37,99,235,.35); box-shadow:0 14px 36px rgba(37,99,235,.12); }
.fa-dark-vars .mb-card { box-shadow:none; }
.fa-dark-vars .mb-card:hover { box-shadow:0 14px 36px rgba(0,0,0,.5), 0 0 0 1px rgba(59,130,246,.18); }
.mb-card::before {
    content:''; position:absolute; inset:0; pointer-events:none; z-index:0;
    background:radial-gradient(var(--glow-radius) circle at var(--glow-x) var(--glow-y), rgba(var(--mb-glow), calc(var(--glow-intensity) * .07)), transparent 65%);
}
.mb-card--border-glow::after {
    content:''; position:absolute; inset:0; padding:1px; border-radius:inherit; pointer-events:none; z-index:1;
    background:radial-gradient(var(--glow-radius) circle at var(--glow-x) var(--glow-y),
        rgba(var(--mb-glow), calc(var(--glow-intensity) * .85)) 0%, rgba(var(--mb-glow), calc(var(--glow-intensity) * .4)) 30%, transparent 60%);
    -webkit-mask:linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite:xor;
    mask:linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); mask-composite:exclude;
}
@media (prefers-reduced-motion: reduce) { .mb-card { transition:none; } }
`;

function getInitials(name) {
    return name ? name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() : 'U';
}

const ROLE_BADGES = {
    superadmin: { label: 'Superadmin', bg: 'bg-purple-100 text-purple-800' },
    admin: { label: 'Administrador Org', bg: 'bg-blue-100 text-blue-800' },
    professional: { label: 'Consultor', bg: 'bg-emerald-100 text-emerald-800' },
    client: { label: 'Cliente', bg: 'bg-slate-100 text-slate-800' },
    user: { label: 'Usuario', bg: 'bg-slate-100 text-slate-800' },
};

export default function Index({ users, organizations }) {
    const { auth, flash } = usePage().props;
    const isSuperAdmin = auth?.user?.rol === 'superadmin';

    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [orgFilter, setOrgFilter] = useState('all');

    const filtered = users.filter((u) => {
        const q = search.toLowerCase();
        const matchSearch = u.nombre.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
        const matchRole = roleFilter === 'all' || u.rol === roleFilter;
        const matchOrg = orgFilter === 'all' || String(u.organizacion_id) === String(orgFilter);
        return matchSearch && matchRole && matchOrg;
    });

    const handleDelete = (user) => {
        if (confirm(`¿Eliminar al usuario "${user.nombre}"?`)) {
            router.delete(route('admin.users.destroy', user.id));
        }
    };

    return (
        <AdminLayout currentRoute="admin.users.index">
            <Head title="Gestión de Usuarios" />

            <div className="min-h-screen p-8">
                {/* Header */}
                <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900">
                            Gestión de Usuarios
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            {isSuperAdmin
                                ? 'Administra los usuarios de todas las organizaciones en el sistema SaaS'
                                : 'Administra los usuarios autorizados en tu organización'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {/* Search */}
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Buscar usuario por nombre o email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-64 rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-4 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            />
                        </div>

                        {/* Org filter for superadmin */}
                        {isSuperAdmin && organizations?.length > 0 && (
                            <select
                                value={orgFilter}
                                onChange={(e) => setOrgFilter(e.target.value)}
                                className="rounded-xl border border-slate-200 bg-white py-2 px-3 text-sm shadow-sm outline-none focus:border-blue-500"
                            >
                                <option value="all">Todas las organizaciones</option>
                                {organizations.map((org) => (
                                    <option key={org.id} value={org.id}>{org.nombre}</option>
                                ))}
                            </select>
                        )}

                        {/* Role filter */}
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-white py-2 px-3 text-sm shadow-sm outline-none focus:border-blue-500"
                        >
                            <option value="all">Todos los roles</option>
                            <option value="superadmin">Superadmin</option>
                            <option value="admin">Administrador</option>
                            <option value="professional">Consultor / Profesional</option>
                            <option value="client">Cliente</option>
                        </select>

                        {/* New user */}
                        <Link
                            href={route('admin.users.create')}
                            className="flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-bold text-white shadow-md transition hover:opacity-95"
                            style={{ background: '#2563EB' }}
                        >
                            <span>+</span> Nuevo Usuario
                        </Link>
                    </div>
                </div>

                {/* Cards grid — efectos de la sección "Características" de la landing */}
                <style dangerouslySetInnerHTML={{ __html: USER_CARDS_CSS }} />
                <MagicBento
                    cards={filtered}
                    glowColor="37, 99, 235"
                    enableStars
                    enableSpotlight
                    enableBorderGlow
                    enableTilt={false}
                    enableMagnetism={false}
                    clickEffect={false}
                    textAutoHide={false}
                    particleCount={8}
                    spotlightRadius={300}
                    renderCard={(user) => (
                        <div className="relative z-[2] flex h-full flex-col justify-between">
                            <div>
                                <div className="mb-4 flex items-center gap-3">
                                    <div
                                        className="flex h-14 w-14 items-center justify-center rounded-2xl text-lg font-extrabold text-white shadow-sm"
                                        style={{ background: user.rol === 'admin' ? '#2563EB' : user.rol === 'professional' ? '#059669' : user.rol === 'superadmin' ? '#7C3AED' : '#475569' }}
                                    >
                                        {getInitials(user.nombre)}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-bold text-base text-slate-900">{user.nombre}</p>
                                        <p className="truncate text-xs text-slate-400">{user.email}</p>
                                        <span className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${ROLE_BADGES[user.rol]?.bg || 'bg-slate-100 text-slate-700'}`}>
                                            {ROLE_BADGES[user.rol]?.label || user.rol}
                                        </span>
                                    </div>
                                </div>

                                {user.organization && (
                                    <div className="mb-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                                        <p className="text-[11px] font-medium text-slate-400">Organización</p>
                                        <p className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-slate-800" title={user.organization.nombre}>
                                            {user.organization.nombre}
                                        </p>
                                    </div>
                                )}

                                <div className="space-y-1.5 text-xs text-slate-500">
                                    {user.telefono && (
                                        <p className="flex items-center gap-2">
                                            <PhoneIcon /> {user.telefono}
                                        </p>
                                    )}
                                    {user.fecha_nacimiento && (
                                        <p className="flex items-center gap-2">
                                            <CakeIcon /> {user.fecha_nacimiento}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                                <Link
                                    href={route('admin.users.edit', user.id)}
                                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
                                >
                                    Editar
                                </Link>
                                <button
                                    onClick={() => handleDelete(user)}
                                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition"
                                    title="Eliminar usuario"
                                    aria-label={`Eliminar a ${user.nombre}`}
                                >
                                    &times;
                                </button>
                            </div>
                        </div>
                    )}
                />

                {filtered.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-400">
                        No se encontraron usuarios.
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

function PhoneIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.1 9.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
        </svg>
    );
}
function CakeIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1M2 21h20M7 8v3M12 8v3M17 8v3M7 4h.01M12 4h.01M17 4h.01" />
        </svg>
    );
}
