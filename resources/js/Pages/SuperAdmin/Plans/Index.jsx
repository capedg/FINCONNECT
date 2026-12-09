import AdminLayout from '@/Layouts/AdminLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function PlansIndex({ plans }) {
    const [editingPlan, setEditingPlan] = useState(null);

    const { data, setData, put, post, processing, reset, errors } = useForm({
        nombre: '',
        slug: '',
        descripcion: '',
        precio_mensual: '',
        max_usuarios: 5,
        max_profesionales: 2,
        max_servicios: 5,
        max_citas_mes: 50,
        is_active: true,
    });

    const handleEdit = (plan) => {
        setEditingPlan(plan);
        setData({
            nombre: plan.nombre,
            slug: plan.slug,
            descripcion: plan.descripcion || '',
            precio_mensual: plan.precio_mensual,
            max_usuarios: plan.max_usuarios,
            max_profesionales: plan.max_profesionales,
            max_servicios: plan.max_servicios,
            max_citas_mes: plan.max_citas_mes,
            is_active: plan.is_active,
        });
    };

    const handleCancel = () => {
        setEditingPlan(null);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingPlan) {
            put(route('superadmin.plans.update', editingPlan.id), {
                onSuccess: () => setEditingPlan(null),
            });
        } else {
            post(route('superadmin.plans.store'), {
                onSuccess: () => reset(),
            });
        }
    };

    return (
        <AdminLayout currentRoute="superadmin.plans.index">
            <Head title="Planes SaaS y Límites" />

            <div className="min-h-screen p-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-extrabold text-slate-900">
                        Planes SaaS y Asignación de Cuotas
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Configura los paquetes de suscripción, límites de recursos y tarifas para organizaciones.
                    </p>
                </div>

                {/* Plans Grid */}
                <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                    {plans.map((p) => (
                        <div
                            key={p.id}
                            className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-sm transition ${
                                p.slug === 'profesional' ? 'border-purple-300 ring-2 ring-purple-500/20' : 'border-slate-200'
                            }`}
                        >
                            <div>
                                {p.slug === 'profesional' && (
                                    <span className="mb-3 inline-block rounded-full bg-purple-100 px-3 py-0.5 text-[11px] font-extrabold uppercase text-purple-700">
                                        Popular
                                    </span>
                                )}
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xl font-black text-slate-900">{p.nombre}</h3>
                                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                                        {p.organizations_count || 0} orgs
                                    </span>
                                </div>

                                <div className="mt-3 flex items-baseline gap-1">
                                    <span className="text-3xl font-extrabold text-slate-900">${p.precio_mensual}</span>
                                    <span className="text-xs text-slate-400">/mes</span>
                                </div>

                                <p className="mt-3 text-xs text-slate-500">{p.descripcion}</p>

                                <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-700">
                                    <div className="flex items-center justify-between">
                                        <span>Max. Usuarios del panel</span>
                                        <strong className="text-slate-900">{p.max_usuarios}</strong>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Max. Consultores / Profesionales</span>
                                        <strong className="text-slate-900">{p.max_profesionales}</strong>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Max. Servicios en catálogo</span>
                                        <strong className="text-slate-900">{p.max_servicios}</strong>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Max. Citas mensuales</span>
                                        <strong className="text-slate-900">{p.max_citas_mes}</strong>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => handleEdit(p)}
                                className="mt-6 w-full rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700 hover:bg-blue-600 hover:text-white transition"
                            >
                                Editar Parámetros y Cuotas
                            </button>
                        </div>
                    ))}
                </div>

                {/* Edit / Create Form */}
                <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 mb-4">
                        {editingPlan ? `Editar Plan: ${editingPlan.nombre}` : 'Crear Nuevo Nivel de Plan SaaS'}
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                    Nombre del Plan *
                                </label>
                                <input
                                    type="text"
                                    value={data.nombre}
                                    onChange={(e) => setData('nombre', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500"
                                    required
                                />
                                {errors.nombre && <p className="text-xs text-red-600 mt-1">{errors.nombre}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                    Slug / Identificador *
                                </label>
                                <input
                                    type="text"
                                    value={data.slug}
                                    onChange={(e) => setData('slug', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500 font-mono"
                                    required
                                />
                                {errors.slug && <p className="text-xs text-red-600 mt-1">{errors.slug}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                    Precio Mensual ($ USD) *
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={data.precio_mensual}
                                    onChange={(e) => setData('precio_mensual', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                    Max. Usuarios
                                </label>
                                <input
                                    type="number"
                                    value={data.max_usuarios}
                                    onChange={(e) => setData('max_usuarios', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                    Max. Profesionales
                                </label>
                                <input
                                    type="number"
                                    value={data.max_profesionales}
                                    onChange={(e) => setData('max_profesionales', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                    Max. Servicios
                                </label>
                                <input
                                    type="number"
                                    value={data.max_servicios}
                                    onChange={(e) => setData('max_servicios', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                    Max. Citas / Mes
                                </label>
                                <input
                                    type="number"
                                    value={data.max_citas_mes}
                                    onChange={(e) => setData('max_citas_mes', e.target.value)}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                                Descripción del Plan
                            </label>
                            <input
                                type="text"
                                value={data.descripcion}
                                onChange={(e) => setData('descripcion', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm shadow-sm outline-none focus:border-blue-500"
                            />
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                            {editingPlan && (
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancelar Edición
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-xl bg-blue-600 px-6 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-700 transition"
                            >
                                {editingPlan ? 'Actualizar Plan' : 'Guardar Nuevo Plan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
