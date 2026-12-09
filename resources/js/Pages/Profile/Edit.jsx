import AdminLayout from '@/Layouts/AdminLayout';
import { Head, usePage } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import { PROFILE_CSS } from './Partials/ui';

const ROLE_LABELS = { superadmin: 'Superadmin', admin: 'Administrador', professional: 'Consultor', client: 'Cliente', user: 'Cliente' };

export default function Edit({ mustVerifyEmail, emailVerified, memberSince, deleteBlockedReason, status }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const org = auth.organization;

    const initials = (user.nombre ?? 'U').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
    const since = memberSince
        ? new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(new Date(`${memberSince}T00:00:00`))
        : null;

    return (
        <AdminLayout currentRoute="profile">
            <Head title="Mi perfil" />
            <style dangerouslySetInnerHTML={{ __html: PROFILE_CSS }} />

            <div className="mx-auto w-full max-w-6xl px-5 py-7 lg:px-10 lg:py-10">
                <header className="mb-8">
                    <h1 className="text-2xl font-semibold tracking-tight" style={{ color: 'var(--fa-text)' }}>Mi perfil</h1>
                    <p className="mt-1 text-sm" style={{ color: 'var(--fa-muted)' }}>Tus datos de acceso y de contacto.</p>
                </header>

                <div className="grid items-start gap-6 lg:grid-cols-[18rem_1fr]">
                    <aside className="pf-card p-6 lg:sticky lg:top-6">
                        <div className="flex items-center gap-4 lg:flex-col lg:items-start">
                            <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl text-xl font-semibold text-white" style={{ background: 'var(--fa-accent)' }} aria-hidden="true">
                                {initials}
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-lg font-semibold" style={{ color: 'var(--fa-text)' }}>{user.nombre}</p>
                                <p className="truncate text-sm" style={{ color: 'var(--fa-muted)' }}>{user.email}</p>
                            </div>
                        </div>

                        <dl className="mt-6 space-y-3 border-t pt-5 text-sm" style={{ borderColor: 'var(--fa-border)' }}>
                            <Detail label="Rol">{ROLE_LABELS[user.rol] ?? user.rol}</Detail>
                            {org?.nombre && <Detail label="Organización">{org.nombre}</Detail>}
                            <Detail label="Correo">
                                <span className="inline-flex items-center gap-1.5" style={{ color: emailVerified ? 'var(--fa-ok)' : 'var(--fa-warn)' }}>
                                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'currentColor' }} aria-hidden="true" />
                                    {emailVerified ? 'Confirmado' : 'Sin confirmar'}
                                </span>
                            </Detail>
                            {since && <Detail label="Miembro desde">{since.charAt(0).toUpperCase() + since.slice(1)}</Detail>}
                        </dl>
                    </aside>

                    <div className="min-w-0 space-y-6">
                        <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} emailVerified={emailVerified} status={status} />
                        <UpdatePasswordForm />
                        <DeleteUserForm blockedReason={deleteBlockedReason} />
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}

function Detail({ label, children }) {
    return (
        <div className="flex items-baseline justify-between gap-3">
            <dt style={{ color: 'var(--fa-muted)' }}>{label}</dt>
            <dd className="min-w-0 text-right font-medium" style={{ color: 'var(--fa-text)' }}>{children}</dd>
        </div>
    );
}
