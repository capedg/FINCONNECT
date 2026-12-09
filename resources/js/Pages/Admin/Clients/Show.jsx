import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

export default function Show({ client }) {
    return (
        <AdminLayout currentRoute="admin.clients.index">
            <Head title={`Cliente - ${client.nombre}`} />

            <div className="min-h-screen p-8 max-w-5xl mx-auto">
                <div className="mb-6 flex items-center gap-3">
                    <Link
                        href={route('admin.clients.index')}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm hover:text-blue-600 border border-slate-200"
                    >
                        &larr;
                    </Link>
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900">{client.nombre}</h1>
                        <p className="text-xs text-slate-500">Historial completo de consultorías y citas</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Client Info Card */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 font-extrabold text-white text-lg shadow-sm">
                                {client.nombre.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h3 className="font-bold text-base text-slate-900">{client.nombre}</h3>
                                <p className="text-xs text-slate-400">{client.email}</p>
                            </div>
                        </div>

                        <div className="space-y-3 text-xs text-slate-600 border-t border-slate-100 pt-4">
                            <div>
                                <span className="text-slate-400 block mb-0.5">Teléfono:</span>
                                <strong className="text-slate-800">{client.telefono || 'No registrado'}</strong>
                            </div>
                            <div>
                                <span className="text-slate-400 block mb-0.5">Documento de Identidad:</span>
                                <strong className="text-slate-800 font-mono">{client.documento_identidad || 'No registrado'}</strong>
                            </div>
                            <div>
                                <span className="text-slate-400 block mb-0.5">Notas del Cliente:</span>
                                <p className="text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                                    {client.notas || 'Sin notas registradas.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Appointment History */}
                    <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h3 className="text-base font-bold text-slate-900 mb-4">
                            Consultorías Agendadas ({client.appointments?.length || 0})
                        </h3>

                        <div className="space-y-3">
                            {client.appointments && client.appointments.length > 0 ? (
                                client.appointments.map((appt) => (
                                    <div key={appt.id} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 transition hover:bg-slate-50">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm text-slate-900">{appt.service?.nombre}</span>
                                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                        appt.estado === 'confirmada' ? 'bg-emerald-100 text-emerald-800' :
                                                        appt.estado === 'realizada' ? 'bg-blue-100 text-blue-800' :
                                                        appt.estado === 'cancelada' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                                                    }`}>
                                                        {appt.estado}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    Consultor: <strong className="text-slate-700">{appt.professional?.nombre}</strong>
                                                </p>
                                            </div>
                                            <span className="font-mono text-xs font-bold text-blue-600">
                                                {appt.codigo_reserva}
                                            </span>
                                        </div>

                                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                                            <span>📅 {appt.fecha} • ⏰ {appt.hora_inicio?.substring(0, 5)} - {appt.hora_fin?.substring(0, 5)}</span>
                                            <span className="uppercase font-semibold text-[10px] text-slate-400">{appt.modalidad}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="py-12 text-center text-sm text-slate-400">
                                    Este cliente aún no registra consultorías.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
