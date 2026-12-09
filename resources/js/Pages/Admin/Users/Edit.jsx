import AdminLayout from '@/Layouts/AdminLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

export default function Edit({ user, organizations }) {
    const { auth } = usePage().props;
    const isSuperAdmin = auth?.user?.rol === 'superadmin';

    const { data, setData, put, processing, errors } = useForm({
        organizacion_id: user.organizacion_id || '',
        nombre: user.nombre || '',
        email: user.email || '',
        password: '',
        password_confirmation: '',
        rol: user.rol || 'admin',
        telefono: user.telefono || '',
        fecha_nacimiento: user.fecha_nacimiento || '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('admin.users.update', user.id));
    };

    return (
        <AdminLayout currentRoute="admin.users.index">
            <Head title={`Editar Usuario - ${user.nombre}`} />

            <div className="min-h-screen p-8 max-w-3xl mx-auto">
                <div className="mb-6 flex items-center gap-3">
                    <Link
                        href={route('admin.users.index')}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm hover:text-blue-600 border border-slate-200"
                    >
                        &larr;
                    </Link>
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900">Editar Usuario</h1>
                        <p className="text-xs text-slate-500">{user.nombre} ({user.email})</p>
                    </div>
                </div>

                <div className="rounded-2xl bg-white p-8 shadow-sm border border-slate-200">
                    <form onSubmit={submit} className="space-y-5">
                        {isSuperAdmin && organizations?.length > 0 && (
                            <div>
                                <InputLabel htmlFor="organizacion_id" value="Organización Asignada" />
                                <select
                                    id="organizacion_id"
                                    className="mt-1 block w-full rounded-xl border-slate-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                                    value={data.organizacion_id}
                                    onChange={(e) => setData('organizacion_id', e.target.value)}
                                >
                                    <option value="">Sin organización (Global)</option>
                                    {organizations.map((org) => (
                                        <option key={org.id} value={org.id}>{org.nombre}</option>
                                    ))}
                                </select>
                                <InputError className="mt-1" message={errors.organizacion_id} />
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="nombre" value="Nombre completo *" />
                                <TextInput
                                    id="nombre"
                                    className="mt-1 block w-full rounded-xl border-slate-200"
                                    value={data.nombre}
                                    onChange={(e) => setData('nombre', e.target.value)}
                                    required
                                />
                                <InputError className="mt-1" message={errors.nombre} />
                            </div>
                            <div>
                                <InputLabel htmlFor="email" value="Correo electrónico *" />
                                <TextInput
                                    id="email"
                                    type="email"
                                    className="mt-1 block w-full rounded-xl border-slate-200"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    required
                                />
                                <InputError className="mt-1" message={errors.email} />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <InputLabel htmlFor="rol" value="Rol de Usuario *" />
                                <select
                                    id="rol"
                                    className="mt-1 block w-full rounded-xl border-slate-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                                    value={data.rol}
                                    onChange={(e) => setData('rol', e.target.value)}
                                >
                                    {isSuperAdmin && <option value="superadmin">Superadministrador Global</option>}
                                    <option value="admin">Administrador de Organización</option>
                                    <option value="professional">Consultor / Profesional</option>
                                    <option value="client">Cliente</option>
                                </select>
                                <InputError className="mt-1" message={errors.rol} />
                            </div>
                            <div>
                                <InputLabel htmlFor="telefono" value="Teléfono" />
                                <TextInput
                                    id="telefono"
                                    type="tel"
                                    className="mt-1 block w-full rounded-xl border-slate-200"
                                    value={data.telefono}
                                    onChange={(e) => setData('telefono', e.target.value)}
                                />
                                <InputError className="mt-1" message={errors.telefono} />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="fecha_nacimiento" value="Fecha de nacimiento" />
                            <TextInput
                                id="fecha_nacimiento"
                                type="date"
                                className="mt-1 block w-full rounded-xl border-slate-200"
                                value={data.fecha_nacimiento}
                                onChange={(e) => setData('fecha_nacimiento', e.target.value)}
                            />
                        </div>

                        <div className="border-t border-slate-100 pt-4">
                            <p className="text-xs text-slate-400 mb-3">Deja las contraseñas en blanco para mantener la actual.</p>
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div>
                                    <InputLabel htmlFor="password" value="Nueva contraseña" />
                                    <TextInput
                                        id="password"
                                        type="password"
                                        className="mt-1 block w-full rounded-xl border-slate-200"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                    />
                                    <InputError className="mt-1" message={errors.password} />
                                </div>
                                <div>
                                    <InputLabel htmlFor="password_confirmation" value="Confirmar nueva contraseña" />
                                    <TextInput
                                        id="password_confirmation"
                                        type="password"
                                        className="mt-1 block w-full rounded-xl border-slate-200"
                                        value={data.password_confirmation}
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                            <Link href={route('admin.users.index')} className="text-sm font-medium text-slate-500 hover:text-slate-700">
                                Cancelar
                            </Link>
                            <button
                                disabled={processing}
                                className="rounded-xl px-8 py-2.5 text-sm font-bold text-white shadow-md transition hover:opacity-90 disabled:opacity-50"
                                style={{ background: '#2563EB' }}
                            >
                                Actualizar Usuario
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
