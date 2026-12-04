import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Form({ organization, plans }) {
    const isEdit = !!organization;

    const { data, setData, post, put, processing, errors } = useForm({
        nombre: organization?.nombre || '',
        slug: organization?.slug || '',
        plan_id: organization?.plan_id || plans?.[0]?.id || '',
        email: organization?.email || '',
        telefono: organization?.telefono || '',
        direccion: organization?.direccion || '',
        descripcion: organization?.descripcion || '',
        color_primario: organization?.color_primario || '#2563EB',
        is_active: organization ? organization.is_active : true,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEdit) {
            put(route('superadmin.organizations.update', organization.id));
        } else {
            post(route('superadmin.organizations.store'));
        }
    };

    return (
        <AdminLayout currentRoute="superadmin.organizations.index">
            <Head title={isEdit ? 'Editar Organización' : 'Nueva Organización'} />

            <div className="min-h-screen p-8 max-w-4xl mx-auto">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <Link
                            href={route('superadmin.organizations.index')}
                            className="text-xs font-semibold text-blue-600 hover:underline"
                        >
                            &larr; Volver al listado
                        </Link>
                        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
                            {isEdit ? `Editar Organización: ${organization.nombre}` : 'Registrar Nueva Organización (Tenant)'}
                        </h1>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Nombre de la Organización *
                            </label>
                            <input
                                type="text"
                                value={data.nombre}
                                onChange={(e) => setData('nombre', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                placeholder="Ej: Consultores Financieros Asociados"
                                required
                            />
                            {errors.nombre && <p className="mt-1 text-xs text-red-600">{errors.nombre}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Slug / Identificador de Reserva
                            </label>
                            <input
                                type="text"
                                value={data.slug}
                                onChange={(e) => setData('slug', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500 font-mono"
                                placeholder="ej: consultores-financieros (auto si se deja vacío)"
                            />
                            {errors.slug && <p className="mt-1 text-xs text-red-600">{errors.slug}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Plan SaaS Asignado *
                            </label>
                            <select
                                value={data.plan_id}
                                onChange={(e) => setData('plan_id', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500 bg-white"
                                required
                            >
                                {plans.map((plan) => (
                                    <option key={plan.id} value={plan.id}>
                                        {plan.nombre} (${plan.precio_mensual}/mes - Max {plan.max_profesionales} consultores, {plan.max_citas_mes} citas)
                                    </option>
                                ))}
                            </select>
                            {errors.plan_id && <p className="mt-1 text-xs text-red-600">{errors.plan_id}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Color de Marca Primario
                            </label>
                            <div className="mt-1.5 flex items-center gap-3">
                                <input
                                    type="color"
                                    value={data.color_primario}
                                    onChange={(e) => setData('color_primario', e.target.value)}
                                    className="h-10 w-16 cursor-pointer rounded-lg border border-slate-200 p-1"
                                />
                                <input
                                    type="text"
                                    value={data.color_primario}
                                    onChange={(e) => setData('color_primario', e.target.value)}
                                    className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm font-mono"
                                />
                            </div>
                            {errors.color_primario && <p className="mt-1 text-xs text-red-600">{errors.color_primario}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Email de Contacto
                            </label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500"
                                placeholder="contacto@empresa.com"
                            />
                            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Teléfono de Contacto
                            </label>
                            <input
                                type="text"
                                value={data.telefono}
                                onChange={(e) => setData('telefono', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500"
                                placeholder="+57 300 000 0000"
                            />
                            {errors.telefono && <p className="mt-1 text-xs text-red-600">{errors.telefono}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                            Dirección de Oficinas
                        </label>
                        <input
                            type="text"
                            value={data.direccion}
                            onChange={(e) => setData('direccion', e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500"
                            placeholder="Calle 100 # 15-20, Oficina 501"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                            Descripción / Biografía Corporativa
                        </label>
                        <textarea
                            rows={3}
                            value={data.descripcion}
                            onChange={(e) => setData('descripcion', e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm shadow-sm outline-none focus:border-blue-500"
                            placeholder="Breve reseña que aparecerá en la página pública de reservas..."
                        />
                    </div>

                    <div className="flex items-center gap-3 border-t border-slate-100 pt-5">
                        <input
                            type="checkbox"
                            id="is_active"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor="is_active" className="text-sm font-medium text-slate-700">
                            Organización activa (permite reservas públicas y acceso al panel de sus usuarios)
                        </label>
                    </div>

                    <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
                        <Link
                            href={route('superadmin.organizations.index')}
                            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition"
                        >
                            Cancelar
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition disabled:opacity-50"
                        >
                            {isEdit ? 'Guardar Cambios' : 'Crear Organización'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
