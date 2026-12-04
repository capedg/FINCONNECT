import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ clients }) {
    const [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState(null);

    const { data, setData, post, put, processing, reset, errors } = useForm({
        nombre: '',
        email: '',
        telefono: '',
        documento_identidad: '',
        notas: '',
    });

    const openCreate = () => {
        setEditingClient(null);
        reset();
        setModalOpen(true);
    };

    const openEdit = (client) => {
        setEditingClient(client);
        setData({
            nombre: client.nombre,
            email: client.email,
            telefono: client.telefono || '',
            documento_identidad: client.documento_identidad || '',
            notas: client.notas || '',
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingClient) {
            put(route('admin.clients.update', editingClient.id), {
                onSuccess: () => {
                    setModalOpen(false);
                    reset();
                },
            });
        } else {
            post(route('admin.clients.store'), {
                onSuccess: () => {
                    setModalOpen(false);
                    reset();
                },
            });
        }
    };

    const handleDelete = (client) => {
        if (confirm(`¿Eliminar al cliente "${client.nombre}"?`)) {
            router.delete(route('admin.clients.destroy', client.id));
        }
    };

    const filtered = clients.filter((c) => {
        const q = search.toLowerCase();
        return c.nombre.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || (c.telefono && c.telefono.toLowerCase().includes(q));
    });

    return (
        <AdminLayout currentRoute="admin.clients.index">
            <Head title="Directorio de Clientes" />

            <div className="min-h-screen p-8">
                {/* Header */}
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900">
                            Directorio de Clientes
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Historial, datos de contacto y registro de consultorías de tus clientes.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Buscar cliente por nombre o email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-64 rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-4 text-sm shadow-sm outline-none focus:border-blue-500"
                            />
                        </div>

                        <button
                            onClick={openCreate}
                            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition"
                        >
                            <span>+</span> Nuevo Cliente
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            <tr>
                                <th className="py-3.5 px-6">Cliente</th>
                                <th className="py-3.5 px-6">Contacto</th>
                                <th className="py-3.5 px-6">Documento</th>
                                <th className="py-3.5 px-6 text-center">Consultorías</th>
                                <th className="py-3.5 px-6 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((c) => (
                                <tr key={c.id} className="hover:bg-slate-50/70 transition">
                                    <td className="py-4 px-6 font-semibold text-slate-900">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 font-bold text-xs text-slate-700">
                                                {c.nombre.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900">{c.nombre}</p>
                                                <p className="text-xs text-slate-400">{c.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6 text-xs text-slate-600">
                                        {c.telefono || 'Sin teléfono'}
                                    </td>
                                    <td className="py-4 px-6 text-xs font-mono text-slate-600">
                                        {c.documento_identidad || 'N/A'}
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
                                            {c.appointments_count || 0} citas
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-right space-x-2">
                                        <Link
                                            href={route('admin.clients.show', c.id)}
                                            className="font-semibold text-blue-600 hover:text-blue-800 text-xs"
                                        >
                                            Historial
                                        </Link>
                                        <button
                                            onClick={() => openEdit(c)}
                                            className="font-semibold text-slate-600 hover:text-slate-800 text-xs"
                                        >
                                            Editar
                                        </button>
                                        <button
                                            onClick={() => handleDelete(c)}
                                            className="font-semibold text-red-500 hover:text-red-700 text-xs"
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filtered.length === 0 && (
                        <div className="p-12 text-center text-sm text-slate-400">
                            No se encontraron clientes registrados.
                        </div>
                    )}
                </div>

                {/* Modal Form */}
                {modalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
                        <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl animate-fade-in">
                            <h2 className="text-lg font-bold text-slate-900 mb-4">
                                {editingClient ? 'Editar Cliente' : 'Registrar Nuevo Cliente'}
                            </h2>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                        Nombre Completo *
                                    </label>
                                    <input
                                        type="text"
                                        value={data.nombre}
                                        onChange={(e) => setData('nombre', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500"
                                        required
                                    />
                                    {errors.nombre && <p className="text-xs text-red-600 mt-1">{errors.nombre}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                            Correo Electrónico *
                                        </label>
                                        <input
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500"
                                            required
                                        />
                                        {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                            Teléfono
                                        </label>
                                        <input
                                            type="text"
                                            value={data.telefono}
                                            onChange={(e) => setData('telefono', e.target.value)}
                                            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500"
                                            placeholder="+57 300 000 0000"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                        Documento / Identificación
                                    </label>
                                    <input
                                        type="text"
                                        value={data.documento_identidad}
                                        onChange={(e) => setData('documento_identidad', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500 font-mono"
                                        placeholder="CC / NIT / Pasaporte"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                        Notas o Antecedentes
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={data.notas}
                                        onChange={(e) => setData('notas', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500"
                                        placeholder="Información adicional relevante del cliente..."
                                    />
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setModalOpen(false)}
                                        className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition"
                                    >
                                        {editingClient ? 'Actualizar' : 'Guardar'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
