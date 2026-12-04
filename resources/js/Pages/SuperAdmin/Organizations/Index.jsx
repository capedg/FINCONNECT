import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ organizations }) {
    const [search, setSearch] = useState('');

    const filtered = organizations.filter((org) => {
        const q = search.toLowerCase();
        return org.nombre.toLowerCase().includes(q) || org.slug.toLowerCase().includes(q) || (org.email && org.email.toLowerCase().includes(q));
    });

    const handleDelete = (org) => {
        if (confirm(`¿Eliminar la organización "${org.nombre}"? Esto eliminará todos sus usuarios, profesionales y citas asociadas.`)) {
            router.delete(route('superadmin.organizations.destroy', org.id));
        }
    };

    return (
        <AdminLayout currentRoute="superadmin.organizations.index">
            <Head title="Gestión de Organizaciones SaaS" />

            <div className="min-h-screen p-8">
                {/* Header */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900">
                            Organizaciones / Tenants
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Administración global de organizaciones registradas en la plataforma SaaS.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Buscar organización..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-64 rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-4 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            />
                        </div>

                        <Link
                            href={route('superadmin.organizations.create')}
                            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition"
                        >
                            <span>+</span> Nueva Organización
                        </Link>
                    </div>
                </div>

                {/* Cards Grid */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((org) => (
                        <div key={org.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition">
                            <div>
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="flex h-12 w-12 items-center justify-center rounded-xl font-bold text-white text-lg shadow-sm"
                                            style={{ background: org.color_primario || '#6366F1' }}
                                        >
                                            {org.nombre.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-base text-slate-900 leading-snug">{org.nombre}</h3>
                                            <span className="text-xs font-mono text-slate-400">/{org.slug}</span>
                                        </div>
                                    </div>
                                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                        org.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                                    }`}>
                                        {org.is_active ? 'Activa' : 'Inactiva'}
                                    </span>
                                </div>

                                <p className="mt-3 text-xs text-slate-600 line-clamp-2">
                                    {org.descripcion || 'Sin descripción corporativa registrada.'}
                                </p>

                                {/* Plan badge */}
                                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                    <span className="text-xs text-slate-500 font-medium">Plan suscrito:</span>
                                    <span className="rounded-lg bg-purple-50 px-2.5 py-1 text-xs font-bold text-purple-700 border border-purple-100">
                                        {org.plan?.nombre || 'Básico'}
                                    </span>
                                </div>

                                {/* Usage indicators */}
                                <div className="mt-3 grid grid-cols-4 gap-2 rounded-xl bg-slate-50 p-2.5 text-center text-xs">
                                    <div>
                                        <span className="block font-bold text-slate-900">{org.users_count || 0}</span>
                                        <span className="text-[10px] text-slate-400">Usuarios</span>
                                    </div>
                                    <div>
                                        <span className="block font-bold text-slate-900">{org.professionals_count || 0}</span>
                                        <span className="text-[10px] text-slate-400">Consultores</span>
                                    </div>
                                    <div>
                                        <span className="block font-bold text-slate-900">{org.services_count || 0}</span>
                                        <span className="text-[10px] text-slate-400">Servicios</span>
                                    </div>
                                    <div>
                                        <span className="block font-bold text-slate-900">{org.appointments_count || 0}</span>
                                        <span className="text-[10px] text-slate-400">Citas</span>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4">
                                <a
                                    href={route('booking.show', org.slug)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                                >
                                    Ver Reserva
                                </a>
                                <Link
                                    href={route('superadmin.organizations.edit', org.id)}
                                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-100 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition"
                                >
                                    Editar
                                </Link>
                                <button
                                    onClick={() => handleDelete(org)}
                                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition"
                                    title="Eliminar organización"
                                >
                                    &times;
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {filtered.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-400">
                        No se encontraron organizaciones con los criterios de búsqueda.
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
