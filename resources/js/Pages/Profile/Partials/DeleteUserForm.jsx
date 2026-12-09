import { useForm } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { Field, Section } from './ui';

export default function DeleteUserForm({ blockedReason }) {
    const [confirming, setConfirming] = useState(false);
    const passwordInput = useRef();

    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm({ password: '' });

    const cancel = () => {
        setConfirming(false);
        clearErrors();
        reset();
    };

    const deleteUser = (e) => {
        e.preventDefault();
        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    return (
        <Section danger title="Eliminar cuenta" description="Se borran de forma permanente tu cuenta y todos sus datos. No se puede deshacer.">
            {blockedReason ? (
                <div className="rounded-lg px-4 py-3 text-sm" style={{ background: 'var(--fa-warn-soft)', color: 'var(--fa-warn)' }}>
                    {blockedReason}
                </div>
            ) : !confirming ? (
                <button type="button" className="pf-btn pf-btn-danger" onClick={() => { setConfirming(true); setTimeout(() => passwordInput.current?.focus(), 0); }}>
                    Eliminar mi cuenta
                </button>
            ) : (
                <form onSubmit={deleteUser} className="space-y-4">
                    <p className="text-sm" style={{ color: 'var(--fa-text)' }}>
                        Escribe tu contraseña para confirmar que quieres eliminar tu cuenta.
                    </p>
                    {errors.account && <p role="alert" className="pf-error">{errors.account}</p>}
                    <div className="max-w-sm">
                        <Field id="delete_password" type="password" revealable label="Contraseña" inputRef={passwordInput}
                            value={data.password} onChange={(e) => setData('password', e.target.value)}
                            error={errors.password} autoComplete="current-password" />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <button type="submit" className="pf-btn pf-btn-danger-solid" disabled={processing || !data.password}>
                            {processing ? 'Eliminando…' : 'Eliminar definitivamente'}
                        </button>
                        <button type="button" className="pf-btn pf-btn-secondary" onClick={cancel}>Cancelar</button>
                    </div>
                </form>
            )}
        </Section>
    );
}
