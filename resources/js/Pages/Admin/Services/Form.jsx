import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Form({ service, professionals }) {
    const isEdit = !!service;

    const { data, setData, post, put, processing, errors } = useForm({
        nombre: service?.nombre || '',
        descripcion: service?.descripcion || '',
        duracion_minutos: service?.duracion_minutos || 60,
        precio: service?.precio || '',
        modalidad: service?.modalidad || 'virtual',
        color: service?.color || '#2563EB',
        is_active: service ? service.is_active : true,
        professional_ids: service?.professionals ? service.professionals.map((p) => p.id) : [],
    });

    const handleProfToggle = (id) => {
        const current = [...data.professional_ids];
        const idx = current.indexOf(id);
        if (idx > -1) {
            current.splice(idx, 1);
        } else {
            current.push(id);
        }
        setData('professional_ids', current);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEdit) {
            put(route('admin.services.update', service.id));
        } else {
            post(route('admin.services.store'));
        }
    };

    return (
        <AdminLayout currentRoute="admin.services.index">
            <Head title={isEdit ? 'Editar Servicio' : 'Nuevo Servicio'} />

            <div className="min-h-screen p-8 max-w-4xl mx-auto">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <Link
                            href={route('admin.services.index')}
                            className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                            &larr; Volver al catálogo de servicios
                        </Link>
                        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
                            {isEdit ? `Editar Servicio: ${service.nombre}` : 'Registrar Nuevo Servicio de Consultoría'}
                        </h1>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Nombre del Servicio de Consultoría *
                            </label>
                            <input
                                type="text"
                                value={data.nombre}
                                onChange={(e) => setData('nombre', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500"
                                placeholder="Ej: Diagnóstico Financiero Estratégico"
                                required
                            />
                            {errors.nombre && <p className="mt-1 text-xs text-red-600">{errors.nombre}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Duración de la Sesión (Minutos) *
                            </label>
                            <select
                                value={data.duracion_minutos}
                                onChange={(e) => setData('duracion_minutos', parseInt(e.target.value))}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm bg-white outline-none focus:border-blue-500"
                            >
                                <option value={15}>15 minutos (Express)</option>
                                <option value={30}>30 minutos</option>
                                <option value={45}>45 minutos</option>
                                <option value={60}>60 minutos (1 hora estándar)</option>
                                <option value={90}>90 minutos (1.5 horas)</option>
                                <option value={120}>120 minutos (2 horas)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Precio / Tarifa ($ USD) *
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                value={data.precio}
                                onChange={(e) => setData('precio', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500"
                                placeholder="120.00"
                                required
                            />
                            {errors.precio && <p className="mt-1 text-xs text-red-600">{errors.precio}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Modalidad de Atención *
                            </label>
                            <select
                                value={data.modalidad}
                                onChange={(e) => setData('modalidad', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm bg-white outline-none focus:border-blue-500"
                            >
                                <option value="virtual">Virtual (Videollamada / Enlace Online)</option>
                                <option value="presencial">Presencial (En Oficinas)</option>
                                <option value="hibrida">Híbrida (A elección del cliente)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Color de Etiqueta
                            </label>
                            <div className="mt-1.5 flex items-center gap-3">
                                <input
                                    type="color"
                                    value={data.color}
                                    onChange={(e) => setData('color', e.target.value)}
                                    className="h-10 w-16 cursor-pointer rounded-lg border border-slate-200 p-1"
                                />
                                <input
                                    type="text"
                                    value={data.color}
                                    onChange={(e) => setData('color', e.target.value)}
                                    className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm font-mono"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                            Descripción y Alcance del Servicio
                        </label>
                        <textarea
                            rows={3}
                            value={data.descripcion}
                            onChange={(e) => setData('descripcion', e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500"
                            placeholder="Detalla qué incluye la sesión, temas que se abordan y entregables..."
                        />
                    </div>

                    {/* Professionals selector */}
                    <div className="border-t border-slate-100 pt-5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                            Consultores asignados a este servicio ({data.professional_ids.length} seleccionados)
                        </label>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {professionals.map((prof) => {
                                const checked = data.professional_ids.includes(prof.id);
                                return (
                                    <div
                                        key={prof.id}
                                        onClick={() => handleProfToggle(prof.id)}
                                        className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition ${
                                            checked ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 hover:bg-slate-50'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => {}}
                                                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                            />
                                            <div>
                                                <p className="text-sm font-semibold text-slate-900">{prof.nombre}</p>
                                                <p className="text-xs text-slate-400">{prof.especialidad}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                        <Link
                            href={route('admin.services.index')}
                            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
                        >
                            Cancelar
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition disabled:opacity-50"
                        >
                            {isEdit ? 'Guardar Cambios' : 'Registrar Servicio'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
