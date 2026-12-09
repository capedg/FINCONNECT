import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ services }) {
    const [search, setSearch] = useState('');

    const filtered = services.filter((s) => {
        const q = search.toLowerCase();
        return s.nombre.toLowerCase().includes(q) || (s.descripcion && s.descripcion.toLowerCase().includes(q));
    });

    const handleDelete = (s) => {
        if (confirm(`¿Eliminar el servicio "${s.nombre}"?`)) {
            router.delete(route('admin.services.destroy', s.id));
        }
    };

    return (
        <AdminLayout currentRoute="admin.services.index">
            <Head title="Catálogo de Servicios" />
            <div className="p-6 lg:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">Catálogo de Servicios</h1>
                        <p className="mt-0.5 text-sm text-gray-500">Tipos de consultoría disponibles para reserva.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            placeholder="Buscar..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-400 w-52"
                        />
                        <Link
                            href={route('admin.services.create')}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
                        >
                            + Nuevo
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((s) => (
                        <div key={s.id} className="flex flex-col rounded-xl border border-gray-100 bg-white p-5 hover:shadow-sm transition">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="h-3 w-3 flex-shrink-0 rounded-full"
                                        style={{ background: s.color || '#2563EB' }}
                                    />
                                    <p className="font-semibold text-gray-900">{s.nombre}</p>
                                </div>
                                <span className="flex-shrink-0 font-semibold text-gray-800">${s.precio}</span>
                            </div>

                            <div className="mt-2 flex items-center gap-2">
                                <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600 capitalize">{s.modalidad}</span>
                                <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600">{s.duracion_minutos} min</span>
                            </div>

                            {s.descripcion && (
                                <p className="mt-2.5 text-xs text-gray-500 line-clamp-2">{s.descripcion}</p>
                            )}

                            <div className="mt-3 border-t border-gray-50 pt-3">
                                <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400 mb-1.5">
                                    Consultores ({s.professionals?.length || 0})
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {s.professionals?.length > 0
                                        ? s.professionals.map((p) => (
                                            <span key={p.id} className="rounded-md bg-blue-50 text-blue-700 px-2 py-0.5 text-[11px]">{p.nombre}</span>
                                        ))
                                        : <span className="text-xs text-gray-400 italic">Sin asignar</span>
                                    }
                                </div>
                            </div>

                            <div className="mt-4 flex items-center gap-2 border-t border-gray-50 pt-3">
                                <Link href={route('admin.services.edit', s.id)}
                                    className="flex-1 rounded-lg border border-gray-200 py-1.5 text-center text-xs font-medium text-gray-600 hover:bg-gray-50 transition">
                                    Editar
                                </Link>
                                <button onClick={() => handleDelete(s)}
                                    className="rounded-lg border border-red-100 p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 transition">
                                    ✕
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {filtered.length === 0 && (
                    <div className="rounded-xl border border-dashed border-gray-200 py-16 text-center text-gray-400">
                        No se encontraron servicios.
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
