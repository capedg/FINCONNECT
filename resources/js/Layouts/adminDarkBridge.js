/*
 * Modo oscuro para las pantallas del admin escritas con clases fijas de Tailwind
 * (bg-white, text-slate-900…). Solo actúa dentro de `.fa-dark-vars .fa-main`, así que
 * el modo claro queda exactamente como está. Traduce cada clase a los tokens --fa-*.
 */

const SCOPE = '.fa-dark-vars .fa-main';
const esc = (cls) => cls.replace(/[:/.]/g, (c) => `\\${c}`);

const SHADES = (names, shades) => names.flatMap((n) => shades.map((s) => `${n}-${s}`));
const NEUTRALS = ['slate', 'gray', 'zinc', 'neutral'];

const HUES = {
    ok: ['emerald', 'green', 'teal'],
    danger: ['red', 'rose'],
    warn: ['amber', 'yellow', 'orange'],
    accent: ['blue', 'sky', 'indigo'],
    violet: ['purple', 'violet'],
};
const HUE_TOKENS = {
    ok: { soft: 'var(--fa-ok-soft)', fg: 'var(--fa-ok)', line: 'rgba(52,211,153,.28)' },
    danger: { soft: 'var(--fa-danger-soft)', fg: 'var(--fa-danger)', line: 'rgba(248,113,113,.3)' },
    warn: { soft: 'var(--fa-warn-soft)', fg: 'var(--fa-warn)', line: 'rgba(251,191,36,.28)' },
    accent: { soft: 'var(--fa-accent-soft)', fg: 'var(--fa-accent-text)', line: 'rgba(59,130,246,.35)' },
    violet: { soft: 'rgba(167,139,250,.14)', fg: '#c4b5fd', line: 'rgba(167,139,250,.3)' },
};

const rules = [];
const add = (classes, decl, suffix = '') => {
    const sel = classes.map((c) => `${SCOPE} .${esc(c)}${suffix}`).join(',\n');
    rules.push(`${sel} { ${decl} }`);
};

// Superficies
add(['bg-white', 'bg-white/80', 'bg-white/90'], 'background-color: var(--fa-surface) !important;');
add([...SHADES(NEUTRALS, [50]), 'bg-slate-50/60', 'bg-slate-50/50', 'bg-gray-50/50'].map((c) => (c.startsWith('bg-') ? c : `bg-${c}`)), 'background-color: var(--fa-surface-2) !important;');
add(SHADES(NEUTRALS, [100, 200]).map((c) => `bg-${c}`), 'background-color: var(--fa-neutral-soft) !important;');
add(SHADES(NEUTRALS, [50, 100]).map((c) => `hover:bg-${c}`), 'background-color: var(--fa-surface-2) !important;', ':hover');
add(SHADES(NEUTRALS, [200]).map((c) => `hover:bg-${c}`), 'background-color: var(--fa-neutral-soft) !important;', ':hover');

// Texto
add([...SHADES(NEUTRALS, [900, 800]).map((c) => `text-${c}`), 'text-black'], 'color: var(--fa-text) !important;');
add(SHADES(NEUTRALS, [700, 600]).map((c) => `text-${c}`), 'color: #cfcfd6 !important;');
add(SHADES(NEUTRALS, [500]).map((c) => `text-${c}`), 'color: var(--fa-muted) !important;');
add(SHADES(NEUTRALS, [400, 300]).map((c) => `text-${c}`), 'color: var(--fa-faint) !important;');
add(SHADES(NEUTRALS, [900, 800, 700, 600]).map((c) => `hover:text-${c}`), 'color: var(--fa-text) !important;', ':hover');

// Bordes y divisores
add(SHADES(NEUTRALS, [50, 100, 200, 300]).map((c) => `border-${c}`), 'border-color: var(--fa-border) !important;');
add(SHADES(NEUTRALS, [50, 100, 200]).map((c) => `divide-${c}`), 'border-color: var(--fa-border) !important;', ' > :not([hidden]) ~ :not([hidden])');

// Botones "negros" del modo claro: en oscuro se fundirían con la tarjeta, pasan al azul de acción
const DARK_BUTTONS = SHADES(['gray', 'slate'], [700, 800, 900]).map((c) => `.bg-${c}.text-white`);
rules.push(`${DARK_BUTTONS.map((s) => `${SCOPE} ${s}`).join(',\n')} { background-color: var(--fa-accent) !important; }`);
rules.push(`${DARK_BUTTONS.map((s) => `${SCOPE} ${s}:hover`).join(',\n')} { background-color: var(--fa-accent-hover) !important; }`);

// Colores semánticos (insignias, avisos, estados)
Object.entries(HUES).forEach(([tone, names]) => {
    const t = HUE_TOKENS[tone];
    add(SHADES(names, [50, 100, '50/50', '50/60']).map((c) => `bg-${c}`), `background-color: ${t.soft} !important;`);
    add(SHADES(names, [50, 100]).map((c) => `hover:bg-${c}`), `background-color: ${t.soft} !important;`, ':hover');
    add(SHADES(names, [500, 600, 700, 800, 900]).map((c) => `text-${c}`), `color: ${t.fg} !important;`);
    add(SHADES(names, [600, 700, 800]).map((c) => `hover:text-${c}`), `color: ${t.fg} !important;`, ':hover');
    add(SHADES(names, [100, 200, 300]).map((c) => `border-${c}`), `border-color: ${t.line} !important;`);
});

// Campos de formulario (el plugin @tailwindcss/forms los pinta blancos)
rules.push(`${SCOPE} input:not([type=checkbox]):not([type=radio]):not([type=color]),
${SCOPE} select,
${SCOPE} textarea {
    background-color: var(--fa-surface-2) !important;
    color: var(--fa-text) !important;
    border-color: var(--fa-border) !important;
}`);
rules.push(`${SCOPE} input::placeholder, ${SCOPE} textarea::placeholder { color: var(--fa-faint) !important; }`);
rules.push(`${SCOPE} input[type=checkbox], ${SCOPE} input[type=radio] { background-color: var(--fa-surface-2); border-color: var(--fa-faint); }`);
rules.push(`${SCOPE} input[type=checkbox]:checked, ${SCOPE} input[type=radio]:checked { background-color: var(--fa-accent); border-color: var(--fa-accent); }`);
rules.push(`${SCOPE} select option { background-color: var(--fa-surface); color: var(--fa-text); }`);
rules.push(`${SCOPE} input[type=date], ${SCOPE} input[type=time] { color-scheme: dark; }`);

// Sombras: en oscuro las sombras claras no se ven; se refuerzan un poco
rules.push(`${SCOPE} .shadow-sm, ${SCOPE} .shadow, ${SCOPE} .shadow-md { box-shadow: 0 1px 2px rgba(0,0,0,.35), 0 1px 3px rgba(0,0,0,.25) !important; }`);

export const ADMIN_DARK_BRIDGE_CSS = rules.join('\n');
