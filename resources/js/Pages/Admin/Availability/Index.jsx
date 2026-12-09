import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, router } from '@inertiajs/react';
import { DASH_CSS, EmptyState, PageHeader } from '@/Components/Admin/DashboardKit';
import AvailabilityCalendar from '@/Components/Availability/AvailabilityCalendar';

export default function Index({ professionals, selectedProfessional }) {
    const changeProfessional = (id) =>
        router.get(route('admin.availability.index'), { professional_id: id }, { preserveState: true, preserveScroll: true });

    return (
        <AdminLayout currentRoute="admin.availability.index">
            <Head title="Disponibilidad" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />

            <div className="fd-page mx-auto w-full max-w-7xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title="Disponibilidad"
                    subtitle="Abre las franjas en que cada consultor recibe reservas y bloquea fechas puntuales."
                    actions={professionals.length > 0 && (
                        <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--fa-muted)' }}>
                            Consultor
                            <select
                                value={selectedProfessional?.id ?? ''}
                                onChange={(e) => changeProfessional(e.target.value)}
                                className="rounded-lg border py-2 pl-3 pr-9 text-sm font-medium"
                                style={{ background: 'var(--fa-surface)', borderColor: 'var(--fa-border)', color: 'var(--fa-text)' }}
                            >
                                {professionals.map((p) => (
                                    <option key={p.id} value={p.id}>{p.nombre}{p.especialidad ? ` · ${p.especialidad}` : ''}</option>
                                ))}
                            </select>
                        </label>
                    )}
                />

                <section className="fd-panel p-4 sm:p-5">
                    {selectedProfessional ? (
                        <AvailabilityCalendar professionalId={selectedProfessional.id} />
                    ) : (
                        <EmptyState
                            title="Aún no hay consultores activos"
                            text="Crea un consultor para configurar su horario de atención."
                            action={<Link href={route('admin.professionals.create')} className="fd-link">Crear consultor</Link>}
                        />
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}
