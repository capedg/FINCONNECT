import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { DASH_CSS, PageHeader } from '@/Components/Admin/DashboardKit';
import AvailabilityCalendar from '@/Components/Availability/AvailabilityCalendar';

export default function MyAvailability() {
    return (
        <AdminLayout currentRoute="professional.availability">
            <Head title="Mi disponibilidad" />
            <style dangerouslySetInnerHTML={{ __html: DASH_CSS }} />

            <div className="fd-page mx-auto w-full max-w-7xl px-5 py-7 lg:px-10 lg:py-10">
                <PageHeader
                    title="Mi disponibilidad"
                    subtitle="Los clientes solo pueden reservar dentro de las franjas que abras aquí."
                    actions={<Link href={route('professional.agenda')} className="fd-btn fd-btn-secondary">Volver a mi agenda</Link>}
                />
                <section className="fd-panel p-4 sm:p-5">
                    <AvailabilityCalendar />
                </section>
            </div>
        </AdminLayout>
    );
}
