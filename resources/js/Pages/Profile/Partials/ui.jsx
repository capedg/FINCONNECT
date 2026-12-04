import { Transition } from '@headlessui/react';
import { useState } from 'react';

export const PROFILE_CSS = `
.pf-card { background:var(--fa-surface); border:1px solid var(--fa-border); border-radius:14px; }
.pf-card.is-danger { border-color:color-mix(in srgb, var(--fa-danger) 35%, var(--fa-border)); }
.pf-label { display:block; margin-bottom:6px; font-size:13px; font-weight:500; color:var(--fa-text); }
.pf-hint { margin-top:6px; font-size:12px; color:var(--fa-muted); }
.pf-error { margin-top:6px; font-size:12px; color:var(--fa-danger); }
.pf-input {
    width:100%; height:40px; padding:0 12px; border-radius:10px; font-size:14px;
    background:var(--fa-surface-2) !important; color:var(--fa-text) !important;
    border:1px solid var(--fa-border) !important; box-shadow:none !important;
    transition:border-color .18s ease, box-shadow .18s ease;
}
.pf-input::placeholder { color:var(--fa-faint); }
.pf-input:focus { outline:none; border-color:var(--fa-accent) !important; box-shadow:0 0 0 3px var(--fa-accent-soft) !important; }
.pf-input[aria-invalid="true"] { border-color:var(--fa-danger) !important; }
.pf-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; height:38px; padding:0 16px; border-radius:10px; font-size:14px; font-weight:500; transition:background-color .18s ease, border-color .18s ease, opacity .18s ease; }
.pf-btn:disabled { opacity:.6; cursor:not-allowed; }
.pf-btn-primary { background:var(--fa-accent); color:#fff; }
.pf-btn-primary:hover:not(:disabled) { background:var(--fa-accent-hover); }
.pf-btn-secondary { background:var(--fa-surface); color:var(--fa-text); border:1px solid var(--fa-border); }
.pf-btn-secondary:hover:not(:disabled) { border-color:var(--fa-faint); }
.pf-btn-danger { background:var(--fa-danger-soft); color:var(--fa-danger); border:1px solid color-mix(in srgb, var(--fa-danger) 30%, transparent); }
.pf-btn-danger-solid { background:#dc2626; color:#fff; }
.pf-btn-danger-solid:hover:not(:disabled) { background:#b91c1c; }
.pf-reveal { position:absolute; right:8px; top:50%; translate:0 -50%; display:grid; place-items:center; width:28px; height:28px; border-radius:8px; color:var(--fa-faint); }
.pf-reveal:hover { color:var(--fa-text); background:var(--fa-neutral-soft); }
@media (prefers-reduced-motion: reduce) { .pf-input, .pf-btn { transition:none; } }
`;

export function Section({ title, description, danger = false, children }) {
    return (
        <section className={`pf-card ${danger ? 'is-danger' : ''}`}>
            <header className="border-b px-6 py-5" style={{ borderColor: 'var(--fa-border)' }}>
                <h2 className="text-base font-semibold" style={{ color: danger ? 'var(--fa-danger)' : 'var(--fa-text)' }}>{title}</h2>
                {description && <p className="mt-1 text-sm" style={{ color: 'var(--fa-muted)' }}>{description}</p>}
            </header>
            <div className="px-6 py-5">{children}</div>
        </section>
    );
}

export function Field({ id, label, error, hint, type = 'text', revealable = false, inputRef, ...props }) {
    const [shown, setShown] = useState(false);
    const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

    return (
        <div>
            <label htmlFor={id} className="pf-label">{label}</label>
            <div className="relative">
                <input
                    id={id}
                    ref={inputRef}
                    type={revealable && shown ? 'text' : type}
                    className="pf-input"
                    style={revealable ? { paddingRight: 44 } : undefined}
                    aria-invalid={error ? 'true' : undefined}
                    aria-describedby={described}
                    {...props}
                />
                {revealable && (
                    <button type="button" className="pf-reveal" onClick={() => setShown((s) => !s)} aria-label={shown ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                        {shown ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                )}
            </div>
            {hint && !error && <p id={`${id}-hint`} className="pf-hint">{hint}</p>}
            {error && <p id={`${id}-error`} className="pf-error">{error}</p>}
        </div>
    );
}

export function SavedNote({ show, children = 'Cambios guardados' }) {
    return (
        <Transition show={show} enter="transition-opacity duration-200" enterFrom="opacity-0" leave="transition-opacity duration-500" leaveTo="opacity-0">
            <p role="status" className="flex items-center gap-1.5 text-sm" style={{ color: 'var(--fa-ok)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                {children}
            </p>
        </Transition>
    );
}

function EyeIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>;
}
function EyeOffIcon() {
    return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.9 4.24A9 9 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19M6.61 6.61A18.5 18.5 0 0 0 2 11s3.5 7 10 7a9.7 9.7 0 0 0 5.39-1.61M2 2l20 20M14.12 14.12a3 3 0 1 1-4.24-4.24" /></svg>;
}
