// Loader de envío con los colores del logo: azul #2563EB y turquesa #2DD4BF.

const LOADER_CSS = `
@keyframes fcLoaderPulse { 0%,100% { opacity:.3; transform:scale(1); } 50% { opacity:1; transform:scale(1.2); } }
@keyframes fcLoaderSpin { to { transform: rotate(360deg); } }

.fc-button-loader { display:flex; gap:5px; align-items:center; justify-content:center; height:18px; }
.fc-loader-dot { width:6px; height:6px; background:#fff; border-radius:50%; animation:fcLoaderPulse 1.4s ease-in-out infinite both; }
.fc-loader-dot:nth-child(1) { animation-delay:-0.32s; }
.fc-loader-dot:nth-child(2) { animation-delay:-0.16s; }

.fc-page-loader {
    position:fixed; inset:0; z-index:9999;
    display:flex; align-items:center; justify-content:center;
    background:rgba(4,11,22,.78);
    -webkit-backdrop-filter:blur(4px); backdrop-filter:blur(4px);
    transition:opacity .4s ease, visibility .4s ease;
}
.fc-page-loader.is-hidden { opacity:0; visibility:hidden; pointer-events:none; }
.fc-loader-spinner {
    width:60px; height:60px; margin:0 auto 16px; border-radius:50%;
    border:4px solid rgba(255,255,255,.12);
    border-top-color:#2DD4BF; border-right-color:#2563EB;
    animation:fcLoaderSpin .9s linear infinite;
}
.fc-loader-text { margin:0; color:#2DD4BF; font-size:1rem; font-weight:600; text-align:center; letter-spacing:.01em; }

@media (prefers-reduced-motion: reduce) {
    .fc-loader-dot { animation:none; opacity:.8; }
    .fc-loader-spinner { animation-duration:2.4s; }
}
`;

export function ButtonDots() {
    return (
        <span className="fc-button-loader" aria-hidden="true">
            <span className="fc-loader-dot" />
            <span className="fc-loader-dot" />
            <span className="fc-loader-dot" />
        </span>
    );
}

export function PageLoader({ show, text = 'Verificando...' }) {
    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: LOADER_CSS }} />
            <div className={`fc-page-loader${show ? '' : ' is-hidden'}`} role="status" aria-live="polite" aria-hidden={!show}>
                <div>
                    <div className="fc-loader-spinner" />
                    <p className="fc-loader-text">{show ? text : ''}</p>
                </div>
            </div>
        </>
    );
}
