import { Head, Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import ScrollFloat from '@/Components/ScrollFloat';
import MagicBento from '@/Components/MagicBento';
import BlurText from '@/Components/BlurText';

const VIDEO_SRC       = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260912_104036_bd6924f6-3c8e-417e-8465-6d03c8c2e9e6.mp4';
const VIDEO_SRC_LIGHT = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260517_070729_32a7eb4e-d6e2-4571-badc-91b4dab1ecbe.mp4';
const POSTER_SRC = 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/82e7eb75-c65f-490a-99b5-f3d1cad54200.webp';

const NAV_LINKS = [
    { href: '#como-funciona', label: 'Cómo funciona' },
    { href: '#caracteristicas', label: 'Características' },
    { href: '#organizaciones', label: 'Organizaciones' },
    { href: '#planes', label: 'Planes' },
    { href: '#contacto', label: 'Contacto' },
];

const PAINS = [
    { before: 'Citas duplicadas por coordinación manual', after: 'Agenda centralizada y disponibilidad en tiempo real' },
    { before: 'Llamadas y correos para agendar cada consulta', after: 'Los clientes pueden reservar 24/7 desde tu portal' },
    { before: 'Historial de clientes disperso y sin trazabilidad', after: 'Toda la actividad centralizada en un solo lugar' },
];

const STEPS = [
    { n: '01', title: 'Configura tu organización', desc: 'Registra tus servicios, profesionales y horarios disponibles en minutos.' },
    { n: '02', title: 'Tus clientes agendan', desc: 'Comparte tu enlace y permite que cada cliente encuentre el servicio, profesional y horario que necesita.' },
    { n: '03', title: 'Gestiona tu operación', desc: 'Administra citas, clientes, reprogramaciones y el rendimiento de tu equipo desde un solo lugar.' },
];

const FEATURES = [
    { title: 'Multi-tenant', desc: 'Datos completamente aislados por organización. Cada firma opera en su propio entorno seguro e independiente.' },
    { title: 'Cero solapamientos', desc: 'Validación atómica en tiempo real. Ningún profesional puede tener dos citas en el mismo horario.' },
    { title: '4 roles adaptativos', desc: 'Superadmin, Administrador, Consultor y Cliente. Cada usuario ve exactamente lo que su rol necesita.' },
    { title: 'Portal de reservas', desc: 'Cada organización tiene su propia página pública /reservar con su nombre, logo y servicios.' },
    { title: 'Gestión de disponibilidad', desc: 'Horarios semanales configurables, bloques de tiempo y control de agenda por profesional.' },
    { title: 'Historial completo', desc: 'Trazabilidad total: citas confirmadas, canceladas, reprogramadas y estados con registro de cambios.' },
];

const DEMO_USERS = [
    { role: 'Superadmin', email: 'superadmin@plataforma.com', border: '#4c1d95', bg: '#1e0a3c', text: '#a78bfa' },
    { role: 'Admin', email: 'admin@alpha.com', border: '#1e3a8a', bg: '#0c1a3a', text: '#60a5fa' },
    { role: 'Consultor', email: 'carlos.mendoza@alpha.com', border: '#065f46', bg: '#042a1e', text: '#34d399' },
    { role: 'Cliente', email: 'cliente@ejemplo.com', border: '#1e293b', bg: '#0f172a', text: '#94a3b8' },
];

const HERO_CSS = `
html, body {
    overflow-y: auto !important;
    height: auto !important;
    min-height: 100%;
    background: #070b14 !important;
}

:root {
    --u: min(calc(100vw / 1280), calc(100dvh / 760));
    --ink: #ffffff;
    --ink-muted: #ededed;
    --panel: #181818;
    --white-btn: #fdfdfd;
    --btn-ink: #050505;
    --glass-fill: rgba(0,0,0,.78);
    --glass-line: rgba(255,255,255,.09);
    --dx: 8.5;
    --dy: 13.1;
}
@supports not (height: 100dvh) {
    :root { --u: min(calc(100vw / 1280), calc(100vh / 760)); }
}

.fn-hero {
    position: relative;
    width: 100vw;
    height: 100dvh;
    overflow: hidden;
    background: #000;
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
}
@supports not (height: 100dvh) { .fn-hero { height: 100vh; } }

.fn-bg {
    position: absolute; left: 50%; top: 50%;
    transform: translate(-50%, -50%);
    width: max(100vw, calc(100dvh * 1.6));
    height: max(62.5vw, 100dvh);
    background-color: #000;
}
@supports not (height: 100dvh) {
    .fn-bg { width: max(100vw, calc(100vh * 1.6)); height: max(62.5vw, 100vh); }
}
.fn-bg-light { display: none; }
.fn-bg-dark  { display: block; }

.fn-vid {
    position: absolute; inset: 0;
    width: 100%; height: 100%;
    object-fit: cover; object-position: 51% 8%;
    display: block; background-color: #000;
    pointer-events: none; opacity: 0;
    transition: opacity .9s linear;
    will-change: opacity;
}
.fn-vid.is-active { opacity: 1; }

.fn-tint {
    position: absolute; inset: 0;
    background: #0d2a5e;
    mix-blend-mode: color;
    pointer-events: none;
    z-index: 1;
}

.fn-nav {
    position: absolute; top: 0; left: 0; right: 0;
    height: calc(67 * var(--u));
    display: flex; align-items: center;
    padding-left: calc(24.5 * var(--u));
    padding-right: calc(50.7 * var(--u));
    z-index: 3;
    font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
}

.fn-logo {
    display: flex; align-items: center;
    text-decoration: none; white-space: nowrap;
    line-height: 0;
    will-change: opacity;
}
.fn-logo-img {
    height: calc(58 * var(--u));
    width: auto;
    display: block;
    filter: brightness(0) invert(1);
}

.fn-navlinks {
    position: absolute; left: 50%; top: 50%;
    transform: translate(-50%, -50%) translateX(calc(-23 * var(--u)));
    display: flex; align-items: center;
    gap: calc(24.3 * var(--u)); white-space: nowrap;
}
.fn-navlinks a {
    color: var(--ink-muted); text-decoration: none;
    font-size: calc(11.5 * var(--u)); font-weight: 500;
    letter-spacing: calc(-0.15 * var(--u)); line-height: 1;
    transition: color .2s ease; will-change: opacity;
}
.fn-navlinks a:hover { color: #60a5fa; }

.fn-actions {
    margin-left: auto;
    display: flex; align-items: center;
    gap: calc(6.8 * var(--u));
}

.fn-btn {
    display: inline-flex; align-items: center; justify-content: center;
    font-family: 'Plus Jakarta Sans', inherit; text-decoration: none;
    white-space: nowrap; border: 0; cursor: pointer; will-change: opacity;
}
.fn-btn-login {
    height: calc(28 * var(--u)); padding: 0 calc(12.9 * var(--u));
    border-radius: calc(14 * var(--u));
    background: var(--panel); color: #e8e8e8;
    font-size: calc(11.5 * var(--u)); font-weight: 500;
    letter-spacing: calc(-0.15 * var(--u));
    border: 1px solid transparent;
    transition: background .2s ease, color .2s ease, border-color .2s ease;
}
.fn-btn-login:hover { background: rgba(37,99,235,.18); color: #93c5fd; border-color: rgba(59,130,246,.35); }

.fn-btn-start {
    height: calc(28 * var(--u));
    padding-left: calc(13.5 * var(--u)); padding-right: calc(14.5 * var(--u));
    border-radius: calc(14 * var(--u));
    background: #2563EB; color: #fff;
    font-size: calc(11.1 * var(--u)); font-weight: 500; letter-spacing: 0;
    gap: calc(7 * var(--u)); transition: background .2s ease, box-shadow .2s ease;
}
.fn-btn-start:hover { background: #1d4ed8; box-shadow: 0 0 20px rgba(37,99,235,.4); }
.fn-btn-start .arw { width: calc(11.5 * var(--u)); height: calc(9.6 * var(--u)); }

.fn-burger {
    display: none; margin-left: auto;
    width: calc(40 * var(--u)); height: calc(28 * var(--u));
    align-items: center; justify-content: center;
    background: var(--panel); border-radius: calc(14 * var(--u));
    border: 0; cursor: pointer; padding: 0; will-change: opacity;
}
.fn-burger span {
    display: block; width: 16px; height: 1.5px;
    background: #ededed; border-radius: 2px; position: relative;
}
.fn-burger span::before, .fn-burger span::after {
    content: ''; position: absolute; left: 0;
    width: 16px; height: 1.5px; background: #ededed; border-radius: 2px;
}
.fn-burger span::before { top: -5px; }
.fn-burger span::after { top: 5px; }

.fn-menu { display: none; }
@keyframes fnMenuIn {
    from { opacity: 0; transform: translateY(-6px) scale(.985); }
    to { opacity: 1; transform: none; }
}

.fn-inner {
    position: absolute; left: 50%; top: 50%;
    transform: translate(-50%, -50%) translate(calc(var(--dx) * var(--u)), calc(var(--dy) * var(--u)));
    width: max-content; text-align: center; z-index: 2;
    font-family: 'Plus Jakarta Sans', sans-serif;
}

.fn-h1 {
    margin: 0; font-weight: 800;
    font-family: 'Syne', sans-serif;
    font-size: calc(89 * var(--u));
    line-height: calc(92 * var(--u));
    letter-spacing: calc(-2.5 * var(--u)); color: var(--ink);
}
.fn-h1-line { justify-content: center; flex-wrap: nowrap !important; }

.fn-sub {
    margin: calc(16.1 * var(--u)) 0 0;
    font-weight: 300; font-size: calc(17.4 * var(--u));
    line-height: calc(27 * var(--u));
    letter-spacing: calc(-0.30 * var(--u)); color: #f6f6f6;
    will-change: opacity;
}

.fn-ctas {
    margin-top: calc(21.8 * var(--u));
    display: flex; align-items: center; justify-content: center;
    transform: translateX(calc(-0.75 * var(--u)));
    gap: calc(7 * var(--u));
}

.fn-btn-lg {
    height: calc(39 * var(--u)); border-radius: calc(19.5 * var(--u));
    font-size: calc(13.3 * var(--u)); font-weight: 500;
    letter-spacing: calc(-0.3 * var(--u)); gap: calc(9 * var(--u));
}
.fn-btn-lg .arw { width: calc(13 * var(--u)); height: calc(10.8 * var(--u)); flex-shrink: 0; display: block; }

.fn-primary {
    background: #2563EB; color: #fff;
    padding-left: calc(18.2 * var(--u)); padding-right: calc(19.2 * var(--u));
    transition: background .2s ease, box-shadow .2s ease;
}
.fn-primary:hover { background: #1d4ed8; box-shadow: 0 0 28px rgba(37,99,235,.5); }

.fn-ghost {
    background: rgba(20,184,166,.08); color: #2dd4bf;
    padding: 0 calc(17.4 * var(--u));
    border: 1px solid rgba(20,184,166,.35);
    -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px);
    transition: background .2s ease, border-color .2s ease, box-shadow .2s ease;
}
.fn-ghost:hover { background: rgba(20,184,166,.18); border-color: rgba(20,184,166,.6); box-shadow: 0 0 24px rgba(20,184,166,.25); }

.fn-scroll-hint {
    position: absolute; bottom: calc(28 * var(--u)); left: 50%;
    transform: translateX(-50%); z-index: 2;
    display: flex; flex-direction: column; align-items: center;
    gap: calc(6 * var(--u));
    opacity: 0; animation: fnScrollHint 1s ease 2.2s forwards;
}
@keyframes fnScrollHint {
    from { opacity: 0; transform: translateX(-50%) translateY(6px); }
    to   { opacity: .45; transform: translateX(-50%) translateY(0); }
}
.fn-scroll-hint span {
    font-size: calc(10 * var(--u)); font-weight: 500; letter-spacing: .08em;
    text-transform: uppercase; color: rgba(255,255,255,.5); font-family: 'Plus Jakarta Sans', sans-serif;
}
.fn-scroll-hint svg {
    width: calc(14 * var(--u)); height: calc(14 * var(--u));
    animation: fnBounce 1.6s ease-in-out 2.2s infinite;
}
@keyframes fnBounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(4px); }
}

.fn-hero a:focus-visible, .fn-hero button:focus-visible {
    outline: 2px solid #a78bfa; outline-offset: 3px; border-radius: 99px;
}

/* Entrance animation */
@keyframes fnSubIn      { from { opacity:0; transform:translateY(calc(14 * var(--u))); filter:blur(4px); } to { opacity:1; transform:none; filter:blur(0); } }
@keyframes fnSubInFlat  { from { opacity:0; transform:translateY(calc(12 * var(--u))); } to { opacity:1; transform:none; } }
@keyframes fnPillIn     { from { opacity:0; transform:translateY(calc(8 * var(--u))) scale(.972); } to { opacity:1; transform:none; } }
@keyframes fnLiftIn     { from { opacity:0; transform:translateY(calc(9 * var(--u))); } to { opacity:1; transform:none; } }
@keyframes fnLogoIn     {
    from { opacity:0; transform:translateY(calc(-2.4 * var(--u))) translateY(calc(9 * var(--u))); }
    to   { opacity:1; transform:translateY(calc(-2.4 * var(--u))); }
}
@keyframes fnCTAPulse {
    0%   { box-shadow: 0 0 0 0 rgba(37,99,235,0); }
    42%  { box-shadow: 0 0 40px 8px rgba(37,99,235,.52); }
    100% { box-shadow: 0 0 0 0 rgba(37,99,235,0); }
}

html.fna .fn-logo,
html.fna .fn-navlinks a,
html.fna .fn-actions .fn-btn,
html.fna .fn-burger,
html.fna .fn-sub,
html.fna .fn-ctas .fn-btn { opacity:0; }

html.fna.fng .fn-logo     { animation: fnLogoIn  .62s cubic-bezier(.25,.8,.3,1) .46s both; }
html.fna.fng .fn-navlinks a { animation: fnLiftIn .55s cubic-bezier(.25,.8,.3,1) both; }
html.fna.fng .fn-navlinks a:nth-child(1) { animation-delay:.540s; }
html.fna.fng .fn-navlinks a:nth-child(2) { animation-delay:.585s; }
html.fna.fng .fn-navlinks a:nth-child(3) { animation-delay:.630s; }
html.fna.fng .fn-navlinks a:nth-child(4) { animation-delay:.675s; }
html.fna.fng .fn-navlinks a:nth-child(5) { animation-delay:.720s; }
html.fna.fng .fn-sub      { animation: fnSubIn  .85s cubic-bezier(.16,1,.3,1) .58s both; }
html.fna.fng .fn-btn-login { animation: fnPillIn .55s cubic-bezier(.25,.8,.3,1) .68s both; }
html.fna.fng .fn-burger   { animation: fnPillIn .55s cubic-bezier(.25,.8,.3,1) .68s both; }
html.fna.fng .fn-btn-start { animation: fnPillIn .55s cubic-bezier(.25,.8,.3,1) .73s both; }
html.fna.fng .fn-primary  { animation: fnPillIn .70s cubic-bezier(.16,1,.3,1) .90s both, fnCTAPulse .88s ease-out 1.85s both; }
html.fna.fng .fn-ghost    { animation: fnPillIn .70s cubic-bezier(.16,1,.3,1) .97s both; }

.fn-theme-btn {
    width:36px; height:36px; border-radius:50%;
    background:rgba(255,255,255,.08);
    border:1px solid rgba(255,255,255,.12);
    display:flex; align-items:center; justify-content:center;
    cursor:pointer; color:rgba(255,255,255,.7);
    transition:background .18s, border-color .18s, color .18s;
    flex-shrink:0; margin-left:6px;
}
.fn-theme-btn:hover { background:rgba(255,255,255,.16); color:#fff; }
.fn-mobile-theme-btn {
    display:none;
    width:36px; height:36px; border-radius:50%;
    background:rgba(255,255,255,.08);
    border:1px solid rgba(255,255,255,.12);
    align-items:center; justify-content:center;
    cursor:pointer; color:rgba(255,255,255,.7);
    transition:background .18s, border-color .18s, color .18s;
    flex-shrink:0; margin-right:6px;
}
.fn-mobile-theme-btn:hover { background:rgba(255,255,255,.16); color:#fff; }

/* Tablet */
@media (max-width:1160px) {
    :root { --u: min(max(0.9px, min(calc(100vw / 1280), calc(100dvh / 760))), calc((100vw - 72px) / 575), calc(100dvh / 620)); }
    .fn-h1 { font-size:min(calc(89 * var(--u)), calc((100vw - 48px) / 9.4)); line-height:1.04; }
    .fn-nav  { height:max(58px, calc(67 * var(--u))); padding-left:max(24px, calc(28 * var(--u))); padding-right:max(24px, calc(28 * var(--u))); }
    .fn-navlinks, .fn-actions { display:none; }
    .fn-mobile-theme-btn { display:flex; }
    .fn-burger { display:flex; width:max(46px, calc(48 * var(--u))); height:max(38px, calc(34 * var(--u))); border-radius:999px; }
    .fn-inner  { max-width:calc(100vw - 48px); }
    .fn-sub    { font-size:max(16px, calc(17.4 * var(--u))); line-height:max(25px, calc(27 * var(--u))); }
    .fn-ctas   { margin-top:max(26px, calc(21.8 * var(--u))); gap:max(10px, calc(7 * var(--u))); }
    .fn-btn-lg { height:max(44px, calc(39 * var(--u))); border-radius:max(22px, calc(19.5 * var(--u))); font-size:max(15px, calc(13.3 * var(--u))); gap:max(10px, calc(9 * var(--u))); }
    .fn-primary { padding-left:max(21px, calc(18.2 * var(--u))); padding-right:max(22px, calc(19.2 * var(--u))); }
    .fn-ghost   { padding-left:max(20px, calc(17.4 * var(--u))); padding-right:max(21px, calc(18.4 * var(--u))); }
    .fn-btn-lg .arw { width:max(14px, calc(13 * var(--u))); height:max(11.6px, calc(10.8 * var(--u))); }
    .fn-menu {
        position:absolute; top:calc(max(58px, calc(67 * var(--u))) - 6px);
        right:max(24px, calc(28 * var(--u))); width:min(320px, calc(100vw - 48px));
        background:rgba(10,10,12,.86); -webkit-backdrop-filter:blur(22px); backdrop-filter:blur(22px);
        border:1px solid rgba(255,255,255,.09); border-radius:20px; padding:10px 8px 12px;
        flex-direction:column; box-shadow:0 24px 60px rgba(0,0,0,.55);
        transform-origin:top right; z-index:5;
    }
    .fn-menu.open { display:flex; animation:fnMenuIn .18s ease both; }
    .fn-menu a {
        color:var(--ink-muted); text-decoration:none; font-size:15px; font-weight:500;
        padding:12px 14px; border-radius:12px; transition:background .18s ease, color .18s ease;
    }
    .fn-menu a:hover { background:rgba(255,255,255,.06); color:#fff; }
    .fn-menu .fn-divider { height:1px; background:rgba(255,255,255,.08); margin:8px 14px; }
    .fn-menu .fn-mstart {
        display:flex; align-items:center; justify-content:center; gap:9px;
        background:#2563EB; color:#fff;
        margin:6px 8px 0; padding:13px 16px; border-radius:14px; font-weight:600;
        transition: background .2s ease;
    }
    .fn-menu .fn-mstart:hover { background:#1d4ed8; }
    .fn-menu .fn-mstart .arw { width:13px; height:11px; }
    .fn-menu-theme {
        display:flex; align-items:center; justify-content:space-between;
        padding:12px 14px; font-size:14px; font-weight:500; color:rgba(255,255,255,.5);
    }
    .fn-menu-theme-btn {
        display:flex; align-items:center; gap:7px;
        background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.09);
        border-radius:20px; padding:6px 12px 6px 8px;
        cursor:pointer; transition:background .18s; color:rgba(255,255,255,.7);
        font-size:13px; font-weight:500;
    }
    .fn-menu-theme-btn:hover { background:rgba(255,255,255,.10); }
    html.fna.fng .fn-sub  { animation-name:fnSubInFlat; }
    html.fna.fng .fn-primary { animation-delay:.84s; }
    html.fna.fng .fn-ghost   { animation-delay:.90s; }
}

@media (max-width:552px) {
    :root { --u:1px; }
    .fn-nav { height:56px; padding:0 20px; }
    .fn-logo-img { height:44px; }
    .fn-burger { width:42px; height:36px; }
    .fn-inner { position:absolute; left:0; right:0; top:50%; width:auto; max-width:none; padding:0 20px; transform:translateY(-47%); }
    .fn-h1 { font-size:min(74px, calc((100vw - 44px) / 9.4)); line-height:1.04; letter-spacing:-.02em; }
    .fn-sub { margin-top:16px; font-size:clamp(15.5px, 4vw, 16.5px); line-height:1.6; letter-spacing:0; max-width:42ch; margin-left:auto; margin-right:auto; }
    .fn-sub br { display:none; }
    .fn-ctas { margin-top:24px; gap:10px; transform:none; flex-wrap:wrap; }
    .fn-btn-lg { height:46px; border-radius:23px; font-size:15px; gap:9px; }
    .fn-primary { padding-left:20px; padding-right:21px; }
    .fn-ghost   { padding-left:19px; padding-right:20px; }
    .fn-btn-lg .arw { width:13px; height:11px; }
    .fn-menu { top:50px; left:16px; right:16px; width:auto; }
    .fn-scroll-hint { bottom:24px; }
}
@media (max-width:353px) {
    .fn-ctas { flex-direction:column; align-items:center; }
    .fn-btn-lg { width:min(100%, 272px); }
}
@media (max-width:552px) and (max-height:460px) {
    .fn-h1 { font-size:min(44px, calc((100vw - 44px) / 9.4)); }
    .fn-sub { margin-top:12px; font-size:15px; line-height:1.5; }
    .fn-ctas { margin-top:18px; }
    .fn-inner { transform:translateY(-44%); }
}
@media (prefers-reduced-motion:reduce) {
    html.fna .fn-logo, html.fna .fn-navlinks a, html.fna .fn-actions .fn-btn,
    html.fna .fn-burger, html.fna .fn-sub, html.fna .fn-ctas .fn-btn { opacity:1; }
    *{transition:none!important;animation:none!important}
}
`;

const LANDING_CSS = `
/* ── LANDING SYSTEM ── */
.ls-wrap {
    background: #060d1a;
    color: #fff;
    font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
}

/* Scroll reveal */
.ls-reveal {
    opacity: 0;
    transform: translateY(28px);
    transition: opacity .65s cubic-bezier(.16,1,.3,1), transform .65s cubic-bezier(.16,1,.3,1);
    transition-delay: calc(var(--ls-i, 0) * 0.09s);
}
.ls-reveal.in-view { opacity: 1; transform: translateY(0); }

.ls-reveal-left {
    opacity: 0;
    transform: translateX(-32px);
    transition: opacity .65s cubic-bezier(.16,1,.3,1), transform .65s cubic-bezier(.16,1,.3,1);
    transition-delay: calc(var(--ls-i, 0) * 0.09s);
}
.ls-reveal-left.in-view { opacity: 1; transform: translateX(0); }

.ls-reveal-right {
    opacity: 0;
    transform: translateX(32px);
    transition: opacity .65s cubic-bezier(.16,1,.3,1), transform .65s cubic-bezier(.16,1,.3,1);
    transition-delay: calc(var(--ls-i, 0) * 0.09s);
}
.ls-reveal-right.in-view { opacity: 1; transform: translateX(0); }

.ls-reveal-scale {
    opacity: 0;
    transform: scale(0.93) translateY(16px);
    transition: opacity .65s cubic-bezier(.16,1,.3,1), transform .65s cubic-bezier(.16,1,.3,1);
    transition-delay: calc(var(--ls-i, 0) * 0.09s);
}
.ls-reveal-scale.in-view { opacity: 1; transform: scale(1) translateY(0); }

@media (prefers-reduced-motion: reduce) {
    .ls-reveal, .ls-reveal-left, .ls-reveal-right, .ls-reveal-scale {
        opacity: 1; transform: none; transition: none;
    }
}

/* Sections */
.ls-section {
    max-width: 1100px;
    margin: 0 auto;
    padding: 96px 40px;
    position: relative;
}

/* Typography */
.ls-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: .09em;
    text-transform: uppercase;
    padding: 5px 14px;
    border-radius: 20px;
    margin-bottom: 22px;
}
.ls-teal { background: rgba(20,184,166,.07); border: 1px solid rgba(20,184,166,.2); color: #14b8a6; }
.ls-blue { background: rgba(59,130,246,.07); border: 1px solid rgba(59,130,246,.2); color: #60a5fa; }

.ls-h2 {
    font-family: 'Syne', sans-serif;
    font-size: clamp(28px, 3.8vw, 48px);
    font-weight: 800;
    letter-spacing: -0.03em;
    line-height: 1.08;
    color: #fff;
    margin: 0 0 16px;
    text-wrap: balance;
}
.ls-h3 {
    font-family: 'Syne', sans-serif;
    font-size: 17px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #fff;
    margin: 0 0 8px;
}
.ls-lead {
    font-size: 16px;
    color: #7a90b0;
    line-height: 1.7;
    max-width: 500px;
    margin: 0 0 48px;
}

/* Section divider SVG */
.ls-div-wrap {
    padding: 0 40px;
    max-width: 1100px;
    margin: 0 auto;
    overflow: visible;
}
.ls-hr { display: block; width: 100%; height: 30px; overflow: visible; }

/* Pain cards */
.ls-pain-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
    gap: 16px;
}
.ls-pain-card {
    background: #070d1c;
    border: 1px solid rgba(255,255,255,.055);
    border-radius: 16px;
    padding: 24px;
    position: relative;
    overflow: hidden;
}
.ls-pain-card::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, transparent, rgba(20,184,166,.22), transparent);
}
.ls-row {
    display: flex; align-items: flex-start; gap: 10px;
    padding: 10px 12px; border-radius: 10px;
}
.ls-row + .ls-row { margin-top: 10px; }
.ls-row-x { background: rgba(239,68,68,.05); border: 1px solid rgba(239,68,68,.1); }
.ls-row-ok { background: rgba(20,184,166,.05); border: 1px solid rgba(20,184,166,.12); }
.ls-row-x p { font-size: 13px; color: #7a8aa0; margin: 0; line-height: 1.5; text-decoration: line-through; text-decoration-color: rgba(239,68,68,.35); }
.ls-row-ok p { font-size: 13px; color: #e2e8f0; margin: 0; line-height: 1.5; font-weight: 500; }

/* Steps */
.ls-steps-wrap {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    background: rgba(255,255,255,.025);
    border: 1px solid rgba(255,255,255,.05);
    border-radius: 20px;
    overflow: hidden;
}
.ls-step {
    padding: 40px 32px;
    border-right: 1px solid rgba(255,255,255,.05);
}
.ls-step:last-child { border-right: none; }
.ls-step-n {
    font-family: 'Syne', sans-serif;
    font-size: 62px;
    font-weight: 800;
    color: rgba(255,255,255,.04);
    line-height: 1;
    margin: 0 0 20px;
    font-variant-numeric: tabular-nums;
    display: block;
}
.ls-step p { font-size: 14px; color: #7a90b0; line-height: 1.65; margin: 0; }

/* Feature grid */
.ls-feat-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 1px;
    background: rgba(255,255,255,.04);
    border: 1px solid rgba(255,255,255,.04);
    border-radius: 20px;
    overflow: hidden;
    position: relative;
}
.ls-feat-card {
    background: #060d1a;
    padding: 32px 28px;
    transition: background .2s;
}
.ls-feat-card:hover { background: #0a1628; }
.ls-feat-icon {
    width: 40px; height: 40px; border-radius: 10px;
    background: rgba(20,184,166,.08);
    border: 1px solid rgba(20,184,166,.14);
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 16px; color: #14b8a6;
}
.ls-feat-card p { font-size: 13px; color: #7a90b0; line-height: 1.65; margin: 0; }

/* Org grid */
.ls-org-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 14px;
}
.ls-org-card {
    background: #0a1628;
    border: 1px solid rgba(255,255,255,.06);
    border-radius: 14px; padding: 20px;
    display: flex; flex-direction: column;
    transition: border-color .2s, transform .2s;
}
.ls-org-card:hover { border-color: rgba(255,255,255,.14); transform: translateY(-2px); }

/* CTA band */
.ls-cta-band {
    background: #080f1e;
    border-top: 1px solid rgba(255,255,255,.05);
    border-bottom: 1px solid rgba(255,255,255,.05);
    position: relative;
    overflow: hidden;
}
.ls-cta-inner {
    max-width: 1100px; margin: 0 auto;
    padding: 96px 40px; text-align: center;
    position: relative; z-index: 1;
}
.ls-ring {
    position: absolute; pointer-events: none;
    top: 50%; transform: translateY(-50%);
    width: 340px; height: 340px;
}
.ls-ring-left  { left: -100px; }
.ls-ring-right { right: -100px; transform: translateY(-50%) scaleX(-1); }

/* Buttons */
.ls-btn {
    display: inline-flex; align-items: center; gap: 10px;
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-weight: 600; font-size: 15px;
    padding: 13px 28px; border-radius: 50px;
    text-decoration: none; cursor: pointer; border: none;
    transition: background .18s, border-color .18s, color .18s;
    white-space: nowrap;
}
.ls-btn-primary { background: #14b8a6; color: #051a18; }
.ls-btn-primary:hover { background: #0d9488; }
.ls-btn-secondary {
    background: transparent;
    border: 1px solid rgba(255,255,255,.12);
    color: #94a3b8;
}
.ls-btn-secondary:hover { border-color: rgba(255,255,255,.28); color: #fff; }

/* Demo */
.ls-demo-wrap { max-width: 1100px; margin: 0 auto; padding: 48px 40px; }
.ls-demo-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 8px; }
.ls-demo-label { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; color: #2a3650; margin: 0 0 14px; }

/* Footer */
.ls-footer {
    border-top: 1px solid rgba(255,255,255,.05);
    padding: 30px 40px;
    display: flex; justify-content: space-between; align-items: center;
    max-width: 1100px; margin: 0 auto;
    flex-wrap: wrap; gap: 12px;
    font-size: 13px; color: #7a90b0;
}

/* Responsive */
@media (max-width: 768px) {
    .ls-steps-wrap { grid-template-columns: 1fr; }
    .ls-step { border-right: none; border-bottom: 1px solid rgba(255,255,255,.05); }
    .ls-step:last-child { border-bottom: none; }
}
@media (max-width: 640px) {
    .ls-section { padding: 64px 20px; }
    .ls-div-wrap { padding: 0 20px; }
    .ls-cta-inner { padding: 64px 20px; }
    .ls-footer { padding: 24px 20px; }
    .ls-ring { display: none; }
    .ls-demo-wrap { padding: 40px 20px; }
}
`;

const PREMIUM_CSS = `
/* ══ PREMIUM SECTIONS ══ */

.lp-reveal {
    opacity: 0;
    transform: translateY(32px);
    transition: opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1);
    transition-delay: calc(var(--lp-i, 0) * 0.1s);
}
.lp-reveal.in-view { opacity: 1; transform: translateY(0); }

.lp-reveal-left {
    opacity: 0;
    transform: translateX(-36px);
    transition: opacity .72s cubic-bezier(.16,1,.3,1), transform .72s cubic-bezier(.16,1,.3,1);
    transition-delay: calc(var(--lp-i, 0) * 0.11s);
}
.lp-reveal-left.in-view { opacity: 1; transform: translateX(0); }

.lp-reveal-right {
    opacity: 0;
    transform: translateX(36px);
    transition: opacity .72s cubic-bezier(.16,1,.3,1), transform .72s cubic-bezier(.16,1,.3,1);
    transition-delay: calc(var(--lp-i, 0) * 0.11s);
}
.lp-reveal-right.in-view { opacity: 1; transform: translateX(0); }

.lp-reveal-scale {
    opacity: 0;
    transform: scale(0.95) translateY(12px);
    transition: opacity .55s cubic-bezier(.16,1,.3,1), transform .55s cubic-bezier(.34,1.28,.64,1);
    transition-delay: calc(var(--lp-i, 0) * 0.08s);
}
.lp-reveal-scale.in-view { opacity: 1; transform: scale(1) translateY(0); }

/* gradient text */
.lp-grad-blue-cyan {
    background: linear-gradient(90deg, #3B82F6 0%, #22D3EE 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}
.lp-grad-blue-teal {
    background: linear-gradient(90deg, #3B82F6 0%, #14B8A6 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

/* ── EL PROBLEMA ── */
.lp-prob-section {
    position: relative;
    padding: clamp(96px, 11vw, 152px) 0;
    overflow: hidden;
    background: #060d1a;
}
.lp-prob-bg {
    position: absolute;
    inset: 0;
    background-image: url('/imagenes/oficina2.jpg');
    background-size: cover;
    background-position: 70% 50%;
    opacity: 0.10;
    will-change: background-position;
    -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,.04) 22%, rgba(0,0,0,.18) 45%, rgba(0,0,0,.55) 70%, rgba(0,0,0,.65) 100%);
    mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,.04) 22%, rgba(0,0,0,.18) 45%, rgba(0,0,0,.55) 70%, rgba(0,0,0,.65) 100%);
}
.lp-prob-inner {
    position: relative;
    z-index: 1;
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 40px;
}
.lp-h2 {
    font-family: 'Syne', sans-serif;
    font-size: clamp(36px, 4.8vw, 64px);
    font-weight: 800;
    letter-spacing: -0.035em;
    line-height: 1.0;
    color: #fff;
    margin: 0 0 18px;
    text-wrap: balance;
}
.lp-lead {
    font-size: 17px;
    color: #7a90b0;
    line-height: 1.7;
    max-width: 520px;
    margin: 0 0 56px;
}
.lp-cards-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
}
.lp-card {
    position: relative;
    background: rgba(8,18,35,0.68);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(255,255,255,.07);
    border-radius: 22px;
    padding: 30px 26px 26px;
    overflow: hidden;
    transition: transform .4s cubic-bezier(.16,1,.3,1),
                border-color .4s ease,
                box-shadow .4s ease;
    cursor: default;
}
.lp-card:hover {
    transform: translateY(-8px);
    border-color: rgba(34,211,238,.28);
    box-shadow: 0 24px 64px rgba(0,100,220,.14), 0 0 0 1px rgba(34,211,238,.1);
}
.lp-card-num {
    position: absolute;
    top: -10px;
    right: 18px;
    font-family: 'Syne', sans-serif;
    font-size: 92px;
    font-weight: 800;
    color: rgba(255,255,255,.055);
    line-height: 1;
    pointer-events: none;
    user-select: none;
    letter-spacing: -0.04em;
}
.lp-prob-row {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 11px 13px;
    border-radius: 11px;
    background: rgba(251,113,133,.06);
    border: 1px solid rgba(251,113,133,.12);
    margin-bottom: 13px;
}
.lp-xi {
    width: 26px; height: 26px;
    border-radius: 7px;
    background: rgba(251,113,133,.1);
    display: flex; align-items: center; justify-content: center;
    color: #FB7185;
    flex-shrink: 0;
    transition: transform .3s ease;
}
.lp-card:hover .lp-xi { transform: scale(1.1); }
.lp-card-sep {
    height: 1px;
    background: linear-gradient(90deg, rgba(34,211,238,.18) 0%, rgba(59,130,246,.1) 60%, transparent 100%);
    margin: 0 0 13px;
}
.lp-sol-row {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 11px 13px;
    border-radius: 11px;
    background: rgba(34,211,238,.05);
    border: 1px solid rgba(34,211,238,.12);
}
.lp-chk {
    width: 26px; height: 26px;
    border-radius: 7px;
    background: rgba(34,211,238,.1);
    display: flex; align-items: center; justify-content: center;
    color: #22D3EE;
    flex-shrink: 0;
    transition: transform .3s ease;
}
.lp-card:hover .lp-chk { transform: scale(1.1); }
.lp-prob-text {
    font-size: 13px;
    color: #5e7590;
    line-height: 1.6;
    margin: 3px 0 0;
}
.lp-sol-text {
    font-size: 13px;
    color: #b8cee0;
    line-height: 1.6;
    font-weight: 500;
    margin: 3px 0 0;
    transition: color .3s;
}
.lp-card:hover .lp-sol-text { color: #d8eeff; }

/* ── CÓMO FUNCIONA ── */
.lp-hiw-section {
    position: relative;
    padding: clamp(96px, 11vw, 152px) 0;
    overflow: hidden;
    background: #060d1a;
}
.lp-hiw-inner {
    position: relative;
    z-index: 1;
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 40px;
}
.lp-hiw-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 80px;
    align-items: center;
    margin-top: 52px;
}
/* steps flow */
.lp-flow { display: flex; flex-direction: column; }
.lp-flow-step { display: flex; gap: 22px; align-items: flex-start; }
.lp-flow-left { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; width: 52px; }
.lp-icon-box {
    width: 52px; height: 52px;
    border-radius: 15px;
    background: rgba(37,99,235,.1);
    border: 1px solid rgba(37,99,235,.22);
    display: flex; align-items: center; justify-content: center;
    color: #60A5FA;
    flex-shrink: 0;
    transition: background .35s, border-color .35s, box-shadow .35s;
}
.lp-flow-step:hover .lp-icon-box {
    background: rgba(37,99,235,.18);
    border-color: rgba(59,130,246,.5);
    box-shadow: 0 0 28px rgba(59,130,246,.2);
}
.lp-flow-line {
    width: 2px;
    flex: 1;
    min-height: 36px;
    margin: 4px 0;
    background: linear-gradient(180deg, rgba(37,99,235,.3) 0%, rgba(34,211,238,.25) 100%);
    position: relative;
    overflow: hidden;
    border-radius: 2px;
}
.lp-flow-line::after {
    content: '';
    position: absolute;
    left: 0; right: 0;
    height: 38%;
    background: linear-gradient(180deg, transparent, rgba(34,211,238,.9), transparent);
    animation: lp-flow 2.8s ease-in-out infinite;
    animation-play-state: paused;
}
.lp-flow.in-view .lp-flow-line::after { animation-play-state: running; }
@keyframes lp-flow {
    0%   { top: -38%; }
    100% { top: 138%; }
}
.lp-flow-content {
    padding-top: 10px;
    padding-bottom: 38px;
    flex: 1;
}
.lp-flow-step:last-child .lp-flow-content { padding-bottom: 0; }
.lp-flow-num {
    font-family: 'Syne', sans-serif;
    font-size: 10px; font-weight: 700;
    color: rgba(96,165,250,.5);
    letter-spacing: .12em;
    text-transform: uppercase;
    margin-bottom: 6px;
}
.lp-flow-h3 {
    font-family: 'Syne', sans-serif;
    font-size: 19px; font-weight: 700;
    letter-spacing: -0.02em;
    color: #fff;
    margin: 0 0 8px;
}
.lp-flow-p {
    font-size: 14px;
    color: #7a90b0;
    line-height: 1.7;
    margin: 0;
}
/* mockup */
.lp-mockup-wrap { position: relative; }
.lp-mockup-glow {
    position: absolute;
    inset: 0;
    background: radial-gradient(ellipse at center, rgba(37,99,235,.18) 0%, transparent 70%);
    pointer-events: none;
    transform: scale(1.8);
}
.lp-dashboard {
    position: relative;
    z-index: 1;
    background: rgba(6,13,26,.94);
    border: 1px solid rgba(255,255,255,.07);
    border-radius: 20px;
    padding: 20px;
    box-shadow: 0 40px 80px rgba(0,0,0,.5), 0 0 0 1px rgba(255,255,255,.04), inset 0 1px 0 rgba(255,255,255,.06);
    animation: lp-float 6.5s ease-in-out infinite;
}
@keyframes lp-float {
    0%,100% { transform: translateY(0px); }
    50%      { transform: translateY(-9px); }
}
.lp-db-bar {
    display: flex; align-items: center; gap: 6px;
    margin-bottom: 16px; padding-bottom: 14px;
    border-bottom: 1px solid rgba(255,255,255,.06);
}
.lp-db-dot { width: 8px; height: 8px; border-radius: 50%; }
.lp-db-title { font-size: 11px; font-weight: 600; color: rgba(255,255,255,.4); margin-left: 8px; font-family: 'Plus Jakarta Sans',sans-serif; }
.lp-db-body { display: flex; gap: 14px; }
.lp-db-sidebar { width: 80px; flex-shrink: 0; display: flex; flex-direction: column; gap: 6px; }
.lp-db-nav-item {
    height: 26px; border-radius: 7px;
    background: rgba(255,255,255,.04);
    border: 1px solid rgba(255,255,255,.05);
    display: flex; align-items: center; padding: 0 8px; gap: 5px;
}
.lp-db-nav-item.active { background: rgba(37,99,235,.18); border-color: rgba(37,99,235,.3); }
.lp-db-nav-dot { width: 6px; height: 6px; border-radius: 50%; background: rgba(255,255,255,.18); }
.lp-db-nav-item.active .lp-db-nav-dot { background: #60a5fa; }
.lp-db-nav-line { flex: 1; height: 5px; border-radius: 3px; background: rgba(255,255,255,.08); }
.lp-db-nav-item.active .lp-db-nav-line { background: rgba(96,165,250,.4); }
.lp-db-main { flex: 1; }
.lp-db-cal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.lp-db-cal-label { font-size: 10px; font-weight: 700; color: rgba(255,255,255,.35); font-family: 'Plus Jakarta Sans',sans-serif; letter-spacing: .05em; }
.lp-db-cal-nav { display: flex; gap: 4px; }
.lp-db-cal-nav span {
    width: 16px; height: 16px; border-radius: 4px;
    background: rgba(255,255,255,.06);
    display: flex; align-items: center; justify-content: center;
    font-size: 8px; color: rgba(255,255,255,.28);
}
.lp-db-days { display: grid; grid-template-columns: repeat(7,1fr); gap: 3px; margin-bottom: 3px; }
.lp-db-day-head { text-align: center; font-size: 7px; color: rgba(255,255,255,.18); font-family: 'Plus Jakarta Sans',sans-serif; padding-bottom: 4px; }
.lp-db-cell {
    aspect-ratio: 1; border-radius: 5px;
    display: flex; align-items: center; justify-content: center;
    font-size: 8px; color: rgba(255,255,255,.18); font-family: 'Plus Jakarta Sans',sans-serif;
}
.lp-db-cell.has { background: rgba(37,99,235,.2); border: 1px solid rgba(37,99,235,.3); color: #60a5fa; }
.lp-db-cell.active { background: #2563eb; color: #fff; font-weight: 700; border-radius: 50%; }
.lp-db-cell.teal { background: rgba(20,184,166,.2); border: 1px solid rgba(20,184,166,.3); color: #2dd4bf; }
.lp-db-appts { display: flex; flex-direction: column; gap: 5px; margin-top: 12px; }
.lp-db-appt {
    height: 22px; border-radius: 6px; padding: 0 8px;
    display: flex; align-items: center; gap: 5px;
    font-size: 8px; font-family: 'Plus Jakarta Sans',sans-serif; font-weight: 500;
}
.lp-db-appt.blue  { background: rgba(37,99,235,.2);  border: 1px solid rgba(37,99,235,.25);  color: #93c5fd; }
.lp-db-appt.teal  { background: rgba(20,184,166,.15); border: 1px solid rgba(20,184,166,.2);  color: #5eead4; }
.lp-db-appt.gray  { background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.07); color: rgba(255,255,255,.28); }
.lp-db-appt-dot { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
.lp-db-appt.blue .lp-db-appt-dot  { background: #3b82f6; }
.lp-db-appt.teal .lp-db-appt-dot  { background: #14b8a6; }
.lp-db-appt.gray .lp-db-appt-dot  { background: rgba(255,255,255,.2); }
/* floating notification */
.lp-notif {
    position: absolute;
    bottom: -18px; right: -18px;
    background: rgba(6,13,26,.94);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    border: 1px solid rgba(34,211,238,.22);
    border-radius: 16px;
    padding: 13px 16px;
    display: flex; align-items: center; gap: 12px;
    box-shadow: 0 8px 40px rgba(34,211,238,.12), 0 0 0 1px rgba(255,255,255,.04);
    animation: lp-float-notif 5.5s 1.3s ease-in-out infinite;
    min-width: 188px;
    z-index: 2;
}
@keyframes lp-float-notif {
    0%,100% { transform: translateY(0) rotate(-1.5deg); }
    50%      { transform: translateY(-8px) rotate(-1.5deg); }
}
.lp-notif-icon {
    width: 32px; height: 32px; border-radius: 10px;
    background: rgba(34,211,238,.12);
    border: 1px solid rgba(34,211,238,.25);
    display: flex; align-items: center; justify-content: center;
    color: #22D3EE; flex-shrink: 0;
}
.lp-notif-title { font-size: 12px; font-weight: 700; color: #fff; margin: 0 0 2px; font-family: 'Plus Jakarta Sans',sans-serif; }
.lp-notif-sub   { font-size: 10px; color: rgba(255,255,255,.38); margin: 0; font-family: 'Plus Jakarta Sans',sans-serif; }

/* ── Dashboard focal reveal ── */
.lp-dash-reveal {
    opacity: 0;
    transform: scale(0.96) translateY(20px);
    transition: opacity .65s cubic-bezier(.16,1,.3,1), transform .72s cubic-bezier(.16,1,.3,1);
    transition-delay: 0.25s;
}
.lp-dash-reveal.in-view { opacity: 1; transform: scale(1) translateY(0); }

/* Freeze float until visible */
.lp-dash-reveal .lp-dashboard { animation: none; }
.lp-dash-reveal.in-view .lp-dashboard { animation: lp-float 6.5s ease-in-out infinite; }

/* Hide internals; cascade in after frame settles */
.lp-dash-reveal .lp-db-bar,
.lp-dash-reveal .lp-db-sidebar,
.lp-dash-reveal .lp-db-main { opacity: 0; }

.lp-dash-reveal.in-view .lp-db-bar {
    animation: lp-dash-item .38s cubic-bezier(.16,1,.3,1) .6s both;
}
.lp-dash-reveal.in-view .lp-db-sidebar {
    animation: lp-dash-item .38s cubic-bezier(.16,1,.3,1) .7s both;
}
.lp-dash-reveal.in-view .lp-db-main {
    animation: lp-dash-item .42s cubic-bezier(.16,1,.3,1) .82s both;
}

@keyframes lp-dash-item {
    from { opacity: 0; transform: translateY(7px); }
    to   { opacity: 1; transform: translateY(0); }
}

/* Notification: override always-on float, enter with spring */
.lp-dash-reveal .lp-notif { animation: none; opacity: 0; }
.lp-dash-reveal.in-view .lp-notif {
    animation: lp-dash-notif .55s cubic-bezier(.34,1.35,.64,1) .95s both,
               lp-float-notif 5.5s 1.72s ease-in-out infinite;
}

@keyframes lp-dash-notif {
    from { opacity: 0; transform: translateY(18px) rotate(-1.5deg) scale(.88); }
    to   { opacity: 1; transform: translateY(0) rotate(-1.5deg) scale(1); }
}

/* reduced motion */
@media (prefers-reduced-motion: reduce) {
    .lp-flow-line::after { animation: none; }
    .lp-dashboard { animation: none; }
    .lp-notif { animation: none; }
    .lp-card { transition: none; }
    .lp-reveal,
    .lp-reveal-left,
    .lp-reveal-right,
    .lp-reveal-scale { opacity: 1; transform: none; transition: none; }
    .lp-dash-reveal { opacity: 1; transform: none; transition: none; }
    .lp-dash-reveal .lp-db-bar,
    .lp-dash-reveal .lp-db-sidebar,
    .lp-dash-reveal .lp-db-main { opacity: 1; animation: none; }
    .lp-dash-reveal .lp-notif { opacity: 1; animation: none; }
    .lp-dash-reveal .lp-dashboard { animation: none; }
}

/* responsive */
@media (max-width: 960px) {
    .lp-cards-grid { grid-template-columns: 1fr; }
    .lp-hiw-layout { grid-template-columns: 1fr; gap: 56px; }
    .lp-mockup-wrap { overflow: hidden; padding-bottom: 28px; }
    .lp-notif { bottom: -12px; right: 4px; }
}
@media (max-width: 640px) {
    .lp-prob-inner, .lp-hiw-inner { padding: 0 20px; }
    .lp-card-num { font-size: 68px; }
    .lp-h2 { font-size: clamp(30px, 7vw, 52px); }
    .lp-flow-content { min-width: 0; }
    .lp-flow-h3 { word-break: break-word; }
    .lp-notif { min-width: 152px; font-size: 11px; }
}
`;

/* ══ FEATURES + ORGS PREMIUM CSS ══ */
const FEAT_CSS = `
/* ── Features bento ── */
.lf-section {
    position: relative;
    padding: clamp(96px,11vw,152px) 0;
    background: #060d1a;
    overflow: hidden;
}
.lf-inner {
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 40px;
    position: relative;
    z-index: 1;
}
.lf-bento {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-top: 52px;
}
.lf-card {
    position: relative;
    background: rgba(8,18,35,.65);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid rgba(255,255,255,.07);
    border-radius: 22px;
    padding: 32px 28px 28px;
    overflow: hidden;
    transition: transform .4s cubic-bezier(.16,1,.3,1),
                border-color .35s ease,
                box-shadow .35s ease;
}
.lf-card::before {
    content: '';
    position: absolute;
    top: 0; left: 20px; right: 20px;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(59,130,246,.18), rgba(34,211,238,.12), transparent);
}
.lf-card:hover {
    transform: translateY(-7px);
    border-color: rgba(59,130,246,.22);
    box-shadow: 0 20px 52px rgba(0,80,200,.12), 0 0 0 1px rgba(59,130,246,.06);
}
.lf-card:nth-child(1) { grid-column: span 2; }
.lf-card:nth-child(4) { grid-column: span 2; }
.lf-icon {
    width: 48px; height: 48px;
    border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 20px;
}
.lf-icon-blue { background: rgba(37,99,235,.1); border: 1px solid rgba(37,99,235,.2); color: #60a5fa; }
.lf-icon-teal { background: rgba(20,184,166,.09); border: 1px solid rgba(20,184,166,.18); color: #2dd4bf; }
.lf-icon-violet { background: rgba(139,92,246,.09); border: 1px solid rgba(139,92,246,.18); color: #a78bfa; }
.lf-h3 {
    font-family: 'Syne', sans-serif;
    font-size: 17px; font-weight: 700;
    letter-spacing: -.02em;
    color: #fff;
    margin: 0 0 10px;
}
.lf-p {
    font-size: 14px;
    color: #7a90b0;
    line-height: 1.7;
    margin: 0;
}
.lf-ghost {
    position: absolute;
    bottom: -10px; right: 14px;
    font-family: 'Syne', sans-serif;
    font-size: 88px; font-weight: 800;
    color: rgba(255,255,255,.028);
    line-height: 1;
    pointer-events: none;
    user-select: none;
    letter-spacing: -.04em;
}

/* ── Organizations premium ── */
.lo-section {
    position: relative;
    overflow: hidden;
    padding: clamp(96px,11vw,152px) 0;
    background: #060d1a;
}
.lo-inner {
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 40px;
    position: relative;
    z-index: 1;
}
.lo-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 48px;
    flex-wrap: wrap;
    gap: 16px;
}
.lo-count {
    font-size: 11px; font-weight: 700;
    color: rgba(96,165,250,.65);
    letter-spacing: .08em;
    text-transform: uppercase;
    font-family: 'Plus Jakarta Sans', sans-serif;
    padding: 5px 14px;
    background: rgba(37,99,235,.06);
    border: 1px solid rgba(37,99,235,.14);
    border-radius: 20px;
    flex-shrink: 0;
    align-self: flex-start;
    margin-top: 8px;
}
.lo-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
}
.lo-card {
    position: relative;
    background: rgba(8,18,35,.7);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid rgba(255,255,255,.07);
    border-radius: 22px;
    padding: 24px;
    display: flex; flex-direction: column;
    overflow: hidden;
    transition: transform .4s cubic-bezier(.16,1,.3,1),
                border-color .35s ease,
                box-shadow .35s ease;
}
.lo-card::before {
    content: '';
    position: absolute;
    top: 0; left: 20px; right: 20px;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(34,211,238,.1), transparent);
}
.lo-card:hover {
    transform: translateY(-5px);
    border-color: rgba(34,211,238,.18);
    box-shadow: 0 16px 44px rgba(0,0,0,.28), 0 0 0 1px rgba(34,211,238,.05);
}
.lo-avatar {
    width: 48px; height: 48px;
    border-radius: 14px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; font-weight: 800;
    color: #fff;
    flex-shrink: 0;
    font-family: 'Syne', sans-serif;
}
.lo-name {
    font-family: 'Syne', sans-serif;
    font-size: 15px; font-weight: 700;
    letter-spacing: -.02em;
    color: #fff;
    margin: 0 0 2px;
}
.lo-slug {
    font-size: 11px;
    color: rgba(255,255,255,.2);
    font-family: monospace;
    margin: 0;
}
.lo-desc {
    font-size: 13px;
    color: #7a90b0;
    line-height: 1.65;
    margin: 12px 0 20px;
    flex: 1;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.lo-cta {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: 100%;
    background: rgba(20,184,166,.07);
    border: 1px solid rgba(20,184,166,.17);
    color: #2dd4bf;
    text-align: center;
    padding: 10px 0;
    border-radius: 10px;
    font-size: 13px; font-weight: 600;
    text-decoration: none;
    transition: background .25s, border-color .25s, color .25s;
    font-family: 'Plus Jakarta Sans', sans-serif;
}
.lo-cta:hover {
    background: rgba(20,184,166,.14);
    border-color: rgba(20,184,166,.38);
    color: #5eead4;
}
.lo-empty {
    grid-column: 1 / -1;
    text-align: center;
    padding: 80px 20px;
    background: rgba(8,18,35,.4);
    border: 1px solid rgba(255,255,255,.05);
    border-radius: 22px;
}
.lo-empty-icon {
    width: 52px; height: 52px;
    margin: 0 auto 16px;
    border-radius: 14px;
    background: rgba(37,99,235,.08);
    border: 1px solid rgba(37,99,235,.14);
    display: flex; align-items: center; justify-content: center;
    color: #3b82f6;
}
.lo-empty-p {
    font-size: 15px; color: #2a3650; margin: 0;
    font-family: 'Plus Jakarta Sans', sans-serif;
}

@media (prefers-reduced-motion: reduce) {
    .lf-card, .lo-card { transition: none; }
}
@media (max-width: 960px) {
    .lf-bento { grid-template-columns: 1fr 1fr; }
    .lf-card:nth-child(1) { grid-column: span 2; }
    .lf-card:nth-child(4) { grid-column: span 2; }
}
@media (max-width: 640px) {
    .lf-inner, .lo-inner { padding: 0 20px; }
    .lf-bento { grid-template-columns: 1fr; }
    .lf-card:nth-child(1),
    .lf-card:nth-child(4) { grid-column: span 1; }
    .lf-ghost { display: none; }
    .lo-grid { grid-template-columns: 1fr; }
}

/* ── MagicBento grid ── */
.mb-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-top: 52px;
    position: relative;
    user-select: none;
}
.mb-card {
    position: relative;
    background: rgba(8,18,35,.65);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid rgba(255,255,255,.07);
    border-radius: 22px;
    padding: 32px 28px 28px;
    overflow: hidden;
    cursor: pointer;
    transition: transform .4s cubic-bezier(.16,1,.3,1), border-color .35s ease, box-shadow .35s ease;
    --glow-x: 50%; --glow-y: 50%; --glow-intensity: 0; --glow-radius: 300px;
}
.mb-card::before {
    content: '';
    position: absolute;
    top: 0; left: 20px; right: 20px; height: 1px;
    background: linear-gradient(90deg, transparent, rgba(37,99,235,.18), rgba(34,211,238,.12), transparent);
}
.mb-card:hover {
    transform: translateY(-7px);
    border-color: rgba(37,99,235,.28);
    box-shadow: 0 20px 52px rgba(0,80,200,.15), 0 0 0 1px rgba(37,99,235,.08);
}
.mb-card--border-glow::after {
    content: '';
    position: absolute; inset: 0;
    padding: 1px;
    background: radial-gradient(
        var(--glow-radius) circle at var(--glow-x) var(--glow-y),
        rgba(var(--mb-glow), calc(var(--glow-intensity) * 0.85)) 0%,
        rgba(var(--mb-glow), calc(var(--glow-intensity) * 0.40)) 30%,
        transparent 60%
    );
    border-radius: inherit;
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    pointer-events: none; z-index: 1;
}
.mb-card:nth-child(1) { grid-column: span 2; }
.mb-card:nth-child(4) { grid-column: span 2; }
@media (max-width: 960px) {
    .mb-grid { grid-template-columns: 1fr 1fr; }
    .mb-card:nth-child(1), .mb-card:nth-child(4) { grid-column: span 2; }
}
@media (max-width: 640px) {
    .mb-grid { grid-template-columns: 1fr; }
    .mb-card:nth-child(1), .mb-card:nth-child(4) { grid-column: span 1; }
}
`;

/* ══ LIGHT-MODE THEME OVERRIDES ══
   Applied via html[data-theme="light"] OR prefers-color-scheme:light
   (unless the user has explicitly forced dark with data-theme="dark").
   The base CSS stays as-is (dark). These rules sit on top.          */
const THEME_LIGHT_RULES = `
    body { background:#f4f7ff !important; }

    /* ── Hero — video claro, texto oscuro ── */
    .fn-bg-dark  { display: none; }
    .fn-bg-light { display: block; }
    .fn-tint {
        background: transparent;
        mix-blend-mode: normal;
    }
    .fn-h1  { color: #111827; }
    .fn-sub { color: #374151; }
    .fn-navlinks a { color: #111827 !important; }
    .fn-navlinks a:hover { color: #2563eb !important; }
    .fn-logo-img { filter: brightness(1) invert(0) !important; }
    .fn-btn-login { background: rgba(0,0,0,.06) !important; border-color: rgba(0,0,0,.15) !important; color: #111827 !important; }
    .fn-btn-login:hover { background: rgba(0,0,0,.10) !important; color: #111827 !important; }
    .fn-scroll-hint span { color: rgba(0,0,0,.45); }
    .fn-scroll-hint svg path { stroke: rgba(0,0,0,.40); }

    /* ── Nav toggles (light hero) ── */
    .fn-mobile-theme-btn { background:rgba(0,0,0,.06); border-color:rgba(0,0,0,.12); color:rgba(0,0,0,.55); }
    .fn-mobile-theme-btn:hover { background:rgba(0,0,0,.10); color:rgba(0,0,0,.85); }

    /* ── Landing ── */
    .ls-wrap { background:#f4f7ff; }
    .ls-h2 { color:#0d1b2e; }
    .ls-h3 { color:#0d1b2e; }
    .ls-lead { color:#445168; }

    .ls-pain-card {
        background:#ffffff;
        border-color:rgba(37,99,235,.10);
        box-shadow:0 2px 16px rgba(13,27,46,.06),0 0 0 1px rgba(37,99,235,.07);
    }
    .ls-row-ok p { color:#0d1b2e; }
    .ls-steps-wrap {
        background:rgba(37,99,235,.04);
        border-color:rgba(37,99,235,.10);
    }
    .ls-step { border-right-color:rgba(37,99,235,.10); }
    .ls-step-n { color:rgba(37,99,235,.18); }
    .ls-step p { color:#445168; }
    .ls-feat-grid {
        background:rgba(37,99,235,.04);
        border-color:rgba(37,99,235,.10);
    }
    .ls-feat-card { background:#ffffff; }
    .ls-feat-card:hover { background:#f4f7ff; }
    .ls-feat-card p { color:#445168; }
    .ls-feat-icon { background:rgba(37,99,235,.07); border-color:rgba(37,99,235,.15); }
    .ls-org-card { background:#ffffff; border-color:rgba(37,99,235,.10); }
    .ls-org-card:hover { border-color:rgba(37,99,235,.22); }
    .ls-cta-band {
        background:#eef2fb;
        border-top-color:rgba(37,99,235,.10);
        border-bottom-color:rgba(37,99,235,.10);
    }
    .ls-btn-secondary {
        border-color:rgba(37,99,235,.22);
        color:#445168;
    }
    .ls-btn-secondary:hover { border-color:rgba(37,99,235,.45); color:#0d1b2e; }
    .ls-footer {
        border-top-color:rgba(37,99,235,.10);
        color:#6e7f96;
    }
    .ls-demo-label { color:#445168; }

    /* ── Problem section ── */
    .lp-prob-section { background:#f4f7ff; }
    .lp-prob-bg {
        opacity: 1;
        -webkit-mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,.10) 15%, rgba(0,0,0,.45) 38%, rgba(0,0,0,.80) 62%, rgba(0,0,0,.90) 100%);
        mask-image: linear-gradient(90deg, transparent 0%, rgba(0,0,0,.10) 15%, rgba(0,0,0,.45) 38%, rgba(0,0,0,.80) 62%, rgba(0,0,0,.90) 100%);
        filter: none;
    }
    .lp-h2 { color:#0d1b2e; }
    .lp-lead { color:#445168; }
    .lp-card {
        background:rgba(255,255,255,.95);
        border-color:rgba(37,99,235,.10);
        box-shadow:0 2px 20px rgba(13,27,46,.07),0 0 0 1px rgba(37,99,235,.07);
        backdrop-filter:none; -webkit-backdrop-filter:none;
    }
    .lp-card:hover {
        border-color:rgba(37,99,235,.28);
        box-shadow:0 24px 64px rgba(37,99,235,.12),0 0 0 1px rgba(37,99,235,.1);
    }
    .lp-card-num { color:rgba(37,99,235,.10); }
    .lp-prob-text { color:#445168; }
    .lp-sol-text { color:#0d1b2e; }
    .lp-card:hover .lp-sol-text { color:#0d1b2e; }

    /* ── Cómo funciona ── */
    .lp-hiw-section { background:#f4f7ff; }
    .lp-flow-h3 { color:#0d1b2e; }
    .lp-flow-p { color:#445168; }
    .lp-flow-num { color:rgba(37,99,235,.6); }
    .lp-dashboard {
        background:#ffffff;
        border-color:rgba(37,99,235,.12);
        box-shadow:0 24px 64px rgba(37,99,235,.10),0 0 0 1px rgba(37,99,235,.08),inset 0 1px 0 rgba(255,255,255,.9);
    }
    .lp-db-bar { border-bottom-color:rgba(37,99,235,.10); }
    .lp-db-title { color:#7a8aa0; }
    .lp-db-nav-item { background:rgba(37,99,235,.05); border-color:rgba(37,99,235,.10); }
    .lp-db-nav-item.active { background:rgba(37,99,235,.12); border-color:rgba(37,99,235,.25); }
    .lp-db-nav-dot { background:rgba(13,27,46,.18); }
    .lp-db-nav-line { background:rgba(37,99,235,.15); }
    .lp-db-cal-label { color:#7a8aa0; }
    .lp-db-cal-nav span { background:rgba(37,99,235,.07); color:#7a8aa0; }
    .lp-db-day-head { color:#7a8aa0; }
    .lp-db-cell { color:#7a8aa0; }
    .lp-notif {
        background:rgba(255,255,255,.96);
        border-color:rgba(34,211,238,.28);
        box-shadow:0 8px 40px rgba(37,99,235,.12),0 0 0 1px rgba(37,99,235,.06);
        backdrop-filter:none; -webkit-backdrop-filter:none;
    }
    .lp-notif-title { color:#0d1b2e; }
    .lp-notif-sub { color:#7a8aa0; }

    /* ── Features ── */
    .lf-section { background:#f4f7ff; }
    .lf-card {
        background:#ffffff;
        border-color:rgba(37,99,235,.10);
        backdrop-filter:none; -webkit-backdrop-filter:none;
    }
    .lf-card::before { background:linear-gradient(90deg,transparent,rgba(37,99,235,.10),rgba(37,99,235,.07),transparent); }
    .lf-card:hover {
        border-color:rgba(37,99,235,.25);
        box-shadow:0 20px 52px rgba(37,99,235,.10),0 0 0 1px rgba(37,99,235,.08);
    }
    .lf-h3 { color:#0d1b2e; }
    .lf-p { color:#445168; }
    .lf-ghost { color:rgba(37,99,235,.05); }

    /* ── MagicBento light mode ── */
    .mb-card {
        background: #ffffff;
        border-color: rgba(37,99,235,.10);
        backdrop-filter: none; -webkit-backdrop-filter: none;
    }
    .mb-card::before { background: linear-gradient(90deg, transparent, rgba(37,99,235,.10), rgba(37,99,235,.07), transparent); }
    .mb-card:hover {
        border-color: rgba(37,99,235,.25);
        box-shadow: 0 20px 52px rgba(37,99,235,.10), 0 0 0 1px rgba(37,99,235,.08);
    }
    .lf-ghost { color: rgba(37,99,235,.05); }

    /* ── Organizations ── */
    .lo-section { background:#f4f7ff; }
    .lo-card {
        background:#ffffff;
        border-color:rgba(37,99,235,.10);
        backdrop-filter:none; -webkit-backdrop-filter:none;
    }
    .lo-card::before { background:linear-gradient(90deg,transparent,rgba(37,99,235,.08),transparent); }
    .lo-card:hover { border-color:rgba(37,99,235,.22); box-shadow:0 16px 44px rgba(37,99,235,.08),0 0 0 1px rgba(37,99,235,.06); }
    .lo-name { color:#0d1b2e; }
    .lo-slug { color:rgba(13,27,46,.3); }
    .lo-desc { color:#445168; }
    .lo-empty { background:rgba(37,99,235,.04); border-color:rgba(37,99,235,.10); }
    .lo-empty-p { color:#445168; }

    /* ── Gradient text: override -webkit-text-fill fallback ── */
    .lp-grad-blue-cyan,
    .lp-grad-blue-teal { -webkit-text-fill-color:transparent; }
`;

const THEME_CSS = `
@media (prefers-color-scheme: light) {
    html:not([data-theme="dark"]) {
        ${THEME_LIGHT_RULES}
    }
}
html[data-theme="light"] {
    ${THEME_LIGHT_RULES}
}
`;

function Arw({ cls = '' }) {
    return (
        <svg className={`arw ${cls}`} viewBox="0 0 12 10" fill="none" aria-hidden="true">
            <path d="M0.8 5h10M7.1 1.4 10.9 5l-3.8 3.6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function CheckIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }}>
            <path d="M2.5 7l3.5 3.5 5.5-7" stroke="#14b8a6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function XIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }}>
            <path d="M3 3l8 8M11 3l-8 8" stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
    );
}

function XSmIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
            <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
    );
}

function CheckSmIcon() {
    return (
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
            <path d="M2.5 7l3.5 3.5 5.5-7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function IconSettings() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
        </svg>
    );
}

function IconCalendarCheck() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
            <polyline points="9 16 11 18 15 14"/>
        </svg>
    );
}

function IconDashboard() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="7" height="7" rx="1"/>
            <rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="14" y="14" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/>
        </svg>
    );
}

function FeatIconPremium({ i }) {
    const icons = [
        /* Multi-tenant */
        <svg key="0" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M7 8h.01M12 8h.01M17 8h.01"/></svg>,
        /* Cero solapamientos */
        <svg key="1" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
        /* 4 roles */
        <svg key="2" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
        /* Portal de reservas */
        <svg key="3" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
        /* Disponibilidad */
        <svg key="4" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
        /* Historial */
        <svg key="5" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/></svg>,
    ];
    return icons[i % icons.length];
}

function FeatIcon({ i }) {
    const paths = [
        <path key="0" d="M3 6h8M3 10h8M3 2h8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />,
        <path key="1" d="M7 3v8M5 5h4M5 9h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />,
        <circle key="2" cx="7" cy="7" r="4" stroke="currentColor" strokeWidth="1.4" />,
        <path key="3" d="M2 12l3-3m4-4l3-3M7 7l-2 2 2 2 2-2-2-2z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />,
        <path key="4" d="M2 4h10M2 8h6M2 12h8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />,
        <path key="5" d="M4 7l2 2 4-4M7 2a5 5 0 100 10A5 5 0 007 2z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />,
    ];
    return (
        <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            {paths[i % paths.length]}
        </svg>
    );
}

/* ── SVG decoraciones landing ── */
function NodeDivider() {
    return (
        <div className="ls-div-wrap">
            <svg className="ls-hr" viewBox="0 0 1100 30" preserveAspectRatio="none" aria-hidden="true" fill="none">
                <line x1="0" y1="15" x2="490" y2="15" stroke="rgba(255,255,255,.04)" strokeWidth="1" strokeDasharray="5 7"/>
                <circle cx="497" cy="15" r="2.5" stroke="rgba(255,255,255,.08)" strokeWidth="1"/>
                <circle cx="550" cy="15" r="6" stroke="rgba(20,184,166,.2)" strokeWidth="1.5"/>
                <circle cx="550" cy="15" r="2.5" fill="rgba(20,184,166,.35)"/>
                <circle cx="603" cy="15" r="2.5" stroke="rgba(255,255,255,.08)" strokeWidth="1"/>
                <line x1="610" y1="15" x2="1100" y2="15" stroke="rgba(255,255,255,.04)" strokeWidth="1" strokeDasharray="5 7"/>
            </svg>
        </div>
    );
}

function DotGrid({ id }) {
    return (
        <svg aria-hidden="true" style={{ position:'absolute', inset:0, width:'100%', height:'100%', pointerEvents:'none' }}>
            <defs>
                <pattern id={id} x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,.032)"/>
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${id})`}/>
        </svg>
    );
}

function RingDecor({ flip }) {
    return (
        <svg viewBox="0 0 300 300" className={`ls-ring ${flip ? 'ls-ring-right' : 'ls-ring-left'}`} aria-hidden="true" fill="none">
            <circle cx="150" cy="150" r="120" stroke="rgba(20,184,166,.05)" strokeWidth="1"/>
            <circle cx="150" cy="150" r="88" stroke="rgba(20,184,166,.04)" strokeWidth="1" strokeDasharray="7 6"/>
            <circle cx="150" cy="150" r="56" stroke="rgba(59,130,246,.04)" strokeWidth="1"/>
            <path d="M150 30 A120 120 0 0 1 270 150" stroke="rgba(20,184,166,.14)" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M150 270 A120 120 0 0 1 30 150" stroke="rgba(59,130,246,.1)" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="150" cy="30" r="4" fill="rgba(20,184,166,.2)" stroke="rgba(20,184,166,.45)" strokeWidth="1"/>
            <circle cx="270" cy="150" r="4" fill="rgba(20,184,166,.2)" stroke="rgba(20,184,166,.45)" strokeWidth="1"/>
        </svg>
    );
}

export default function Welcome({ auth, organizations }) {
    const vidA = useRef(null);
    const vidB = useRef(null);
    const vidAL = useRef(null);
    const vidBL = useRef(null);
    const burger = useRef(null);
    const menu = useRef(null);

    /* theme toggle */
    const [theme, setTheme] = useState(() => {
        if (typeof window === 'undefined') return 'dark';
        const stored = localStorage.getItem('fn-theme');
        if (stored === 'light' || stored === 'dark') return stored;
        return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    });

    useEffect(() => {
        const html = document.documentElement;
        html.setAttribute('data-theme', theme);
        localStorage.setItem('fn-theme', theme);
    }, [theme]);

    const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

    /* entrance animation */
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const html = document.documentElement;
        html.classList.add('fna');

        let started = false;
        let safeTimer = null;
        let bootTimer = null;

        const clean = () => {
            if (!started) return;
            clearTimeout(safeTimer);
            html.removeEventListener('animationend', onEnd, true);
            html.classList.remove('fna', 'fng');
        };

        const onEnd = (e) => {
            if (e.animationName === 'fnPillIn' && e.target.classList.contains('fn-ghost')) clean();
        };

        const start = () => {
            if (started) return;
            started = true;
            clearTimeout(bootTimer);
            html.addEventListener('animationend', onEnd, true);
            safeTimer = setTimeout(clean, 2600);
            html.classList.add('fng');
        };

        bootTimer = setTimeout(start, 900);
        if (document.fonts?.ready) document.fonts.ready.then(start, start);
        else start();

        return () => {
            clearTimeout(bootTimer);
            clearTimeout(safeTimer);
            html.classList.remove('fna', 'fng');
        };
    }, []);

    /* video crossfade */
    useEffect(() => {
        const A = vidA.current;
        const B = vidB.current;
        if (!A || !B) return;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            A.removeAttribute('autoplay');
            try { A.pause(); A.currentTime = 0; } catch (_) {}
            try { B.pause(); B.currentTime = 0; } catch (_) {}
            return;
        }

        const FADE = 0.9;
        let cur = A, nxt = B, swapping = false;
        let swapTimer = null;

        const play = (v) => { try { v.play().catch(() => {}); } catch (_) {} };
        play(A);

        const tick = () => {
            if (swapping || !cur.duration) return;
            if (cur.duration - cur.currentTime > FADE) return;
            swapping = true;
            const out = cur;
            nxt.currentTime = 0;
            play(nxt);
            nxt.classList.add('is-active');
            out.classList.remove('is-active');
            [cur, nxt] = [nxt, cur];
            swapTimer = setTimeout(() => {
                out.pause();
                out.currentTime = 0;
                swapping = false;
            }, FADE * 1000 + 100);
        };

        A.addEventListener('timeupdate', tick);
        B.addEventListener('timeupdate', tick);
        return () => {
            A.removeEventListener('timeupdate', tick);
            B.removeEventListener('timeupdate', tick);
            clearTimeout(swapTimer);
        };
    }, []);

    /* burger menu */
    useEffect(() => {
        const b = burger.current;
        const m = menu.current;
        if (!b || !m) return;

        const setOpen = (open) => {
            m.classList.toggle('open', open);
            b.setAttribute('aria-expanded', String(open));
            b.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
        };

        const onBurger = (e) => { e.stopPropagation(); setOpen(!m.classList.contains('open')); };
        const onMenu = (e) => { if (e.target.tagName === 'A') setOpen(false); };
        const onDoc = (e) => {
            if (m.classList.contains('open') && !m.contains(e.target) && !b.contains(e.target)) setOpen(false);
        };
        const onKey = (e) => {
            if (e.key === 'Escape' && m.classList.contains('open')) { setOpen(false); b.focus(); }
        };

        b.addEventListener('click', onBurger);
        m.addEventListener('click', onMenu);
        document.addEventListener('click', onDoc);
        document.addEventListener('keydown', onKey);

        return () => {
            b.removeEventListener('click', onBurger);
            m.removeEventListener('click', onMenu);
            document.removeEventListener('click', onDoc);
            document.removeEventListener('keydown', onKey);
        };
    }, []);

    /* scroll reveal */
    useEffect(() => {
        const els = document.querySelectorAll(
            '.ls-reveal, .ls-reveal-left, .ls-reveal-right, .ls-reveal-scale, ' +
            '.lp-reveal, .lp-reveal-left, .lp-reveal-right, .lp-reveal-scale, ' +
            '.lp-flow, .lp-dash-reveal'
        );
        if (!els.length) return;
        const io = new IntersectionObserver(
            (entries) => entries.forEach(e => {
                if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
            }),
            { threshold: 0.1, rootMargin: '-16px 0px' }
        );
        els.forEach(el => io.observe(el));
        return () => io.disconnect();
    }, []);

    /* parallax on problem section background */
    useEffect(() => {
        const bg = document.querySelector('.lp-prob-bg');
        if (!bg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const onScroll = () => {
            const rect = bg.parentElement.getBoundingClientRect();
            const vh = window.innerHeight;
            if (rect.bottom < 0 || rect.top > vh) return;
            const progress = (vh - rect.top) / (vh + rect.height);
            const y = 50 + (progress - 0.5) * 20;
            bg.style.backgroundPositionY = `${y}%`;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <>
            <Head title="Fincconect — Gestión de consultorías">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
                <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;800&display=block" rel="stylesheet" />
            </Head>

            {/* eslint-disable-next-line react/no-danger */}
            <style dangerouslySetInnerHTML={{ __html: HERO_CSS }} />
            {/* eslint-disable-next-line react/no-danger */}
            <style dangerouslySetInnerHTML={{ __html: THEME_CSS }} />

            {/* ── HERO ── */}
            <main className="fn-hero">
                {/* Dark mode video */}
                <div className="fn-bg fn-bg-dark" role="img" aria-label="Esfera terrestre animada sobre fondo estelar">
                    <video className="fn-vid is-active" ref={vidA} autoPlay muted loop playsInline preload="auto" disablePictureInPicture aria-hidden="true" poster={POSTER_SRC}>
                        <source src={VIDEO_SRC} type="video/mp4" />
                    </video>
                    <video className="fn-vid" ref={vidB} muted loop playsInline preload="auto" disablePictureInPicture aria-hidden="true" poster={POSTER_SRC}>
                        <source src={VIDEO_SRC} type="video/mp4" />
                    </video>
                    <div className="fn-tint" aria-hidden="true" />
                </div>
                {/* Light mode video */}
                <div className="fn-bg fn-bg-light" role="img" aria-label="Paisaje natural sobre fondo luminoso" aria-hidden="true">
                    <video className="fn-vid is-active" ref={vidAL} autoPlay muted loop playsInline preload="auto" disablePictureInPicture aria-hidden="true">
                        <source src={VIDEO_SRC_LIGHT} type="video/mp4" />
                    </video>
                    <video className="fn-vid" ref={vidBL} muted loop playsInline preload="auto" disablePictureInPicture aria-hidden="true">
                        <source src={VIDEO_SRC_LIGHT} type="video/mp4" />
                    </video>
                    <div className="fn-tint" aria-hidden="true" />
                </div>

                {/* Nav */}
                <header className="fn-nav">
                    <a href="/" className="fn-logo">
                        <img src="/imagenes/logo.png" alt="Fincconect" className="fn-logo-img" />
                    </a>
                    <nav className="fn-navlinks" aria-label="Principal">
                        {NAV_LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
                    </nav>
                    <div className="fn-actions">
                        {auth?.user ? (
                            <Link href={route('dashboard')} className="fn-btn fn-btn-start">
                                Ir al panel <Arw />
                            </Link>
                        ) : (<>
                            <Link href={route('login')} className="fn-btn fn-btn-login">Iniciar sesión</Link>
                            <Link href={route('provider.register')} className="fn-btn fn-btn-start">
                                Registrar organización <Arw />
                            </Link>
                        </>)}
                        <button
                            className="fn-theme-btn"
                            onClick={toggleTheme}
                            aria-label={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
                            title={theme === 'light' ? 'Modo oscuro' : 'Modo claro'}
                        >
                            {theme === 'light' ? (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                            ) : (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                            )}
                        </button>
                    </div>
                    <button
                        className="fn-mobile-theme-btn"
                        onClick={toggleTheme}
                        aria-label={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
                        title={theme === 'light' ? 'Modo oscuro' : 'Modo claro'}
                    >
                        {theme === 'light' ? (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                        ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                        )}
                    </button>
                    <button className="fn-burger" ref={burger} id="fn-burger" aria-label="Abrir menú" aria-expanded="false" aria-controls="fn-menu">
                        <span></span>
                    </button>
                </header>

                {/* Mobile menu */}
                <nav className="fn-menu" id="fn-menu" ref={menu} aria-label="Móvil">
                    {NAV_LINKS.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
                    <div className="fn-divider" />
                    {auth?.user ? (
                        <Link href={route('dashboard')} className="fn-mstart">Ir al panel <Arw /></Link>
                    ) : (<>
                        <Link href={route('login')}>Iniciar sesión</Link>
                        <Link href={route('provider.register')} className="fn-mstart">
                            Registrar organización <Arw />
                        </Link>
                    </>)}
                    <div className="fn-divider" />
                    <div className="fn-menu-theme">
                        <span>Apariencia</span>
                        <button className="fn-menu-theme-btn" onClick={toggleTheme} aria-label={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}>
                            {theme === 'light' ? (
                                <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg> Modo oscuro</>
                            ) : (
                                <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg> Modo claro</>
                            )}
                        </button>
                    </div>
                </nav>

                {/* Hero copy */}
                <div className="fn-inner">
                    <h1 className="fn-h1" aria-label="Consultoría profesional.">
                        <BlurText as="span" className="fn-h1-line" text="Consultoría" animateBy="letters" direction="top" delay={45} baseDelay={150} />
                        <BlurText as="span" className="fn-h1-line" text="profesional." animateBy="letters" direction="top" delay={45} baseDelay={150 + 11 * 45} />
                    </h1>
                    <p className="fn-sub">
                        Digitaliza la gestión de citas y servicios de tu firma.<br />
                        Sin solapamientos. Sin procesos manuales.<br />
                        Con portales de reserva propios para cada organización.
                    </p>
                    <div className="fn-ctas">
                        <Link href={route('provider.register')} className="fn-btn fn-btn-lg fn-primary">
                            Registrar organización <Arw cls="lg" />
                        </Link>
                        <a href="#organizaciones" className="fn-btn fn-btn-lg fn-ghost">
                            Ver organizaciones <Arw cls="lg" />
                        </a>
                    </div>
                </div>

                {/* Scroll hint */}
                <div className="fn-scroll-hint" aria-hidden="true">
                    <span>Descubrir</span>
                    <svg viewBox="0 0 14 14" fill="none">
                        <path d="M7 2v10M3.5 8.5 7 12l3.5-3.5" stroke="rgba(255,255,255,.5)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
            </main>

            {/* ── LANDING CONTENT ── */}
            <div className="ls-wrap">
                <style dangerouslySetInnerHTML={{ __html: LANDING_CSS }} />

                {/* ── PAIN (PREMIUM) ── */}
                <style dangerouslySetInnerHTML={{ __html: PREMIUM_CSS }} />
                <section id="como-funciona" className="lp-prob-section">
                    <div className="lp-prob-inner">
                        <div className="lp-reveal ls-eyebrow ls-teal" style={{ '--lp-i': 0 }}>El problema</div>
                        <ScrollFloat as="h2" containerClassName="lp-h2" scrollStart="top bottom" scrollEnd="center center" stagger={0.025}>
                            {'Adiós a los procesos '}
                            <span className="lp-grad-blue-cyan">manuales</span>
                        </ScrollFloat>
                        <p className="lp-reveal lp-lead" style={{ '--lp-i': 2 }}>
                            La gestión tradicional consume tiempo que podrías dedicar a tus clientes.
                        </p>
                        <div className="lp-cards-grid">
                            {PAINS.map((p, i) => (
                                <div key={i} className="lp-reveal-scale lp-card" style={{ '--lp-i': i + 3 }}>
                                    <div className="lp-card-num">0{i + 1}</div>
                                    <div className="lp-prob-row">
                                        <div className="lp-xi"><XSmIcon /></div>
                                        <p className="lp-prob-text">{p.before}</p>
                                    </div>
                                    <div className="lp-card-sep" />
                                    <div className="lp-sol-row">
                                        <div className="lp-chk"><CheckSmIcon /></div>
                                        <p className="lp-sol-text">{p.after}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <NodeDivider />

                {/* ── HOW IT WORKS (PREMIUM) ── */}
                <section className="lp-hiw-section">
                    <div className="lp-hiw-inner">
                        <div className="lp-reveal ls-eyebrow ls-blue" style={{ '--lp-i': 0 }}>Cómo funciona</div>
                        <ScrollFloat as="h2" containerClassName="lp-h2" scrollStart="top bottom" scrollEnd="center center" stagger={0.018}>
                            {'De la configuración a la primera cita '}
                            <span className="lp-grad-blue-teal">en minutos</span>
                        </ScrollFloat>
                        <div className="lp-hiw-layout">
                            {/* steps flow */}
                            <div className="lp-flow">
                                {[
                                    { icon: <IconSettings />, ...STEPS[0] },
                                    { icon: <IconCalendarCheck />, ...STEPS[1] },
                                    { icon: <IconDashboard />, ...STEPS[2] },
                                ].map((s, i) => (
                                    <div key={i} className="lp-flow-step">
                                        <div className="lp-flow-left">
                                            <div className="lp-reveal-left lp-icon-box" style={{ '--lp-i': i + 2 }}>{s.icon}</div>
                                            {i < 2 && <div className="lp-flow-line" aria-hidden="true" />}
                                        </div>
                                        <div className="lp-reveal-left lp-flow-content" style={{ '--lp-i': i + 2 }}>
                                            <div className="lp-flow-num">{s.n}</div>
                                            <h3 className="lp-flow-h3">{s.title}</h3>
                                            <p className="lp-flow-p">{s.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {/* CSS dashboard mockup */}
                            <div className="lp-dash-reveal lp-mockup-wrap">
                                <div className="lp-mockup-glow" aria-hidden="true" />
                                <div className="lp-dashboard">
                                    <div className="lp-db-bar">
                                        <div className="lp-db-dot" style={{ background: '#ff5f57' }} />
                                        <div className="lp-db-dot" style={{ background: '#febc2e' }} />
                                        <div className="lp-db-dot" style={{ background: '#28c840' }} />
                                        <span className="lp-db-title">Panel de citas</span>
                                    </div>
                                    <div className="lp-db-body">
                                        <div className="lp-db-sidebar">
                                            {['Inicio','Citas','Clientes','Equipo','Config'].map((label, i) => (
                                                <div key={i} className={`lp-db-nav-item${i === 1 ? ' active' : ''}`}>
                                                    <div className="lp-db-nav-dot" />
                                                    <div className="lp-db-nav-line" />
                                                </div>
                                            ))}
                                        </div>
                                        <div className="lp-db-main">
                                            <div className="lp-db-cal-header">
                                                <span className="lp-db-cal-label">SEPTIEMBRE 2026</span>
                                                <div className="lp-db-cal-nav">
                                                    <span>‹</span><span>›</span>
                                                </div>
                                            </div>
                                            <div className="lp-db-days">
                                                {['L','M','X','J','V','S','D'].map(d => (
                                                    <div key={d} className="lp-db-day-head">{d}</div>
                                                ))}
                                                {[...Array(30)].map((_, i) => {
                                                    const d = i + 1;
                                                    const cls = d === 21 ? 'active' : [5,8,12,15,19,23,26].includes(d) ? 'has' : [28,29].includes(d) ? 'teal' : '';
                                                    return <div key={i} className={`lp-db-cell${cls ? ' '+cls : ''}`}>{d}</div>;
                                                })}
                                            </div>
                                            <div className="lp-db-appts">
                                                <div className="lp-db-appt blue"><div className="lp-db-appt-dot"/>10:00 — García, L.</div>
                                                <div className="lp-db-appt teal"><div className="lp-db-appt-dot"/>11:30 — Martínez, C.</div>
                                                <div className="lp-db-appt gray"><div className="lp-db-appt-dot"/>14:00 — Disponible</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="lp-notif" aria-live="polite">
                                    <div className="lp-notif-icon">
                                        <IconCalendarCheck />
                                    </div>
                                    <div>
                                        <p className="lp-notif-title">¡Cita agendada!</p>
                                        <p className="lp-notif-sub">Hoy 11:30 · Martínez, C.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <NodeDivider />

                {/* ── FEATURES (PREMIUM) ── */}
                <style dangerouslySetInnerHTML={{ __html: FEAT_CSS }} />
                <section id="caracteristicas" className="lf-section">
                    <div className="lf-inner">
                        <div className="lp-reveal ls-eyebrow ls-teal" style={{ '--lp-i': 0 }}>Características</div>
                        <ScrollFloat as="h2" containerClassName="lp-h2" scrollStart="top bottom" scrollEnd="center center" stagger={0.03}>
                            {'Todo lo que tu firma '}
                            <span className="lp-grad-blue-teal">necesita</span>
                        </ScrollFloat>
                        <MagicBento
                            cards={FEATURES}
                            glowColor="37, 99, 235"
                            enableTilt={true}
                            enableMagnetism={true}
                            enableSpotlight={true}
                            enableBorderGlow={true}
                            enableStars={true}
                            clickEffect={true}
                            particleCount={10}
                            spotlightRadius={320}
                            renderCard={(f, i) => (
                                <>
                                    <div className="lf-ghost">{String(i + 1).padStart(2, '0')}</div>
                                    <div className={`lf-icon ${['lf-icon-blue', 'lf-icon-teal', 'lf-icon-violet'][i % 3]}`}>
                                        <FeatIconPremium i={i} />
                                    </div>
                                    <h3 className="lf-h3">{f.title}</h3>
                                    <p className="lf-p">{f.desc}</p>
                                </>
                            )}
                        />
                    </div>
                </section>

                <NodeDivider />

                {/* ── ORGANIZATIONS (PREMIUM) ── */}
                <section id="organizaciones" className="lo-section">
                    <div className="lp-prob-bg" aria-hidden="true" />
                    <div className="lo-inner">
                        <div className="lo-header">
                            <div>
                                <div className="lp-reveal ls-eyebrow ls-blue" style={{ '--lp-i': 0 }}>En la plataforma</div>
                                <ScrollFloat as="h2" containerClassName="lp-h2" style={{ marginBottom: 0 }} scrollStart="top bottom" scrollEnd="center center" stagger={0.03}>
                                    {'Organizaciones '}
                                    <span className="lp-grad-blue-cyan">activas</span>
                                </ScrollFloat>
                            </div>
                            <div className="lp-reveal lo-count" style={{ '--lp-i': 2 }}>
                                {organizations?.length || 0} org{organizations?.length !== 1 ? 's' : ''}
                            </div>
                        </div>
                        <div className="lo-grid">
                            {organizations?.length > 0 ? organizations.map((org, i) => (
                                <div key={org.id} className="lp-reveal-scale lo-card" style={{ '--lp-i': i % 3 + 2 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                                        <div className="lo-avatar" style={{ background: org.color_primario || '#2563EB' }}>
                                            {org.nombre.charAt(0).toUpperCase()}
                                        </div>
                                        <div style={{ minWidth: 0 }}>
                                            <p className="lo-name">{org.nombre}</p>
                                            <p className="lo-slug">/reservar/{org.slug}</p>
                                        </div>
                                    </div>
                                    <p className="lo-desc">{org.descripcion || 'Servicios de consultoría profesional.'}</p>
                                    <a href={route('booking.show', org.slug)} className="lo-cta">
                                        Agendar cita →
                                    </a>
                                </div>
                            )) : (
                                <div className="lp-reveal lo-empty" style={{ '--lp-i': 2 }}>
                                    <div className="lo-empty-icon"><IconDashboard /></div>
                                    <p className="lo-empty-p">Aún no hay organizaciones activas.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* ── CTA FINAL ── */}
                <div id="planes" className="ls-cta-band">
                    <RingDecor />
                    <RingDecor flip />
                    <div className="ls-cta-inner">
                        <div className="ls-reveal ls-eyebrow ls-teal">Empieza hoy</div>
                        <ScrollFloat as="h2" containerClassName="ls-h2" scrollStart="top bottom" scrollEnd="center center" stagger={0.02}>
                            {'Profesionaliza la gestión de tu firma ahora'}
                        </ScrollFloat>
                        <p className="ls-reveal" style={{ fontSize: 16, color: '#455268', margin: '0 auto 40px', maxWidth: 440, lineHeight: 1.7 }}>
                            Registra tu organización y configura tu primer portal de reservas en minutos.
                        </p>
                        <div className="ls-reveal" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap', '--ls-i': 3 }}>
                            <Link href={route('provider.register')} className="ls-btn ls-btn-primary">
                                Registrar mi organización <Arw />
                            </Link>
                            <Link href={route('login')} className="ls-btn ls-btn-secondary">
                                Ya tengo cuenta
                            </Link>
                        </div>
                    </div>
                </div>

                {/* ── DEMO CREDENTIALS ── */}
                <div id="contacto" className="ls-demo-wrap">
                    <p className="ls-demo-label">Accesos de demostración · contraseña: admin123</p>
                    <div className="ls-demo-grid">
                        {DEMO_USERS.map((u) => (
                            <div key={u.role} style={{ border: `1px solid ${u.border}`, background: u.bg, borderRadius: 10, padding: '10px 14px' }}>
                                <p style={{ fontSize: 11, fontWeight: 700, color: u.text, margin: '0 0 3px', fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{u.role}</p>
                                <p style={{ fontSize: 10, fontFamily: 'monospace', color: u.text, opacity: .75, margin: 0, wordBreak: 'break-all' }}>{u.email}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── FOOTER ── */}
                <footer>
                    <div className="ls-footer">
                        <span>© {new Date().getFullYear()} Fincconect</span>
                        <span>Plataforma SaaS · Gestión de consultorías</span>
                    </div>
                </footer>
            </div>
        </>
    );
}
