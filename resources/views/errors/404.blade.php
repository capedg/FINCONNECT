<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>Página no encontrada · {{ config('app.name', 'Fincconect') }}</title>
    <link rel="icon" href="/favicon.ico">
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=figtree:400,500,600,700,800|concert-one:400&display=swap" rel="stylesheet">
    <script>
        // Misma preferencia de tema que el resto de la app (clave fn-theme)
        try { var t = localStorage.getItem('fn-theme'); if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t); } catch (e) {}
    </script>
    <style>
        :root {
            --bg: #F5F8FC; --surface: #FFFFFF; --border: #E2E8F0; --text: #0B1B3A; --muted: #56657D;
            --blue: #2563EB; --blue-hover: #3B82F6; --teal: #0D9488;
            --stage: #E6EEFA; --ghost: rgba(11, 27, 58, .07); --shadow: rgba(11, 27, 58, .12);
            /* Personajes: ropa con los colores del logo, piel y garrote originales */
            --cloth-1: #2563EB; --cloth-2: #1E3A8A; --cloth-3: #2DD4BF;
            --hair: #13242C; --skin-1: #EAB08C; --skin-2: #D9766C; --skin-3: #B2524D; --wood: #601513;
            --logo-light: block; --logo-dark: none;
        }
        @media (prefers-color-scheme: dark) {
            :root:not([data-theme="light"]) {
                --bg: #07122A; --surface: #0D1B38; --border: #1E2E4F; --text: #E8EEF8; --muted: #93A3BE;
                --blue: #3B82F6; --blue-hover: #60A5FA; --teal: #2DD4BF;
                --stage: #15274D; --ghost: rgba(232, 238, 248, .05); --shadow: rgba(0, 0, 0, .35);
                --cloth-1: #3B82F6; --cloth-2: #1D4ED8; --hair: #050B18; --wood: #7A2420;
                --logo-light: none; --logo-dark: block;
            }
        }
        :root[data-theme="dark"] {
            --bg: #07122A; --surface: #0D1B38; --border: #1E2E4F; --text: #E8EEF8; --muted: #93A3BE;
            --blue: #3B82F6; --blue-hover: #60A5FA; --teal: #2DD4BF;
            --stage: #15274D; --ghost: rgba(232, 238, 248, .05); --shadow: rgba(0, 0, 0, .35);
            --cloth-1: #3B82F6; --cloth-2: #1D4ED8; --hair: #050B18; --wood: #7A2420;
            --logo-light: none; --logo-dark: block;
        }

        * { box-sizing: border-box; margin: 0; }
        body {
            min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; overflow-x: hidden;
            background: var(--bg); color: var(--text);
            font-family: Figtree, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
            -webkit-font-smoothing: antialiased;
        }
        header { padding: 24px clamp(16px, 5vw, 48px); }
        header img { height: 30px; width: auto; }
        .logo-light { display: var(--logo-light); }
        .logo-dark { display: var(--logo-dark); }

        main { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 16px 48px; }

        /* ───── Escena ───── */
        .scene { position: relative; width: 500px; height: 330px; }
        .scene::before {
            content: ""; position: absolute; left: 50%; top: 52%; width: 440px; height: 440px; transform: translate(-50%, -50%);
            border-radius: 50%; background: radial-gradient(circle, var(--stage) 0%, transparent 68%); z-index: -2;
        }
        .ghost {
            position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%); z-index: -1;
            font-family: 'Concert One', cursive; font-size: 250px; line-height: 1; color: var(--ghost); user-select: none;
        }
        .container { position: absolute; left: 0; top: 15px; width: 500px; height: 300px; }
        .container::after {
            content: ""; position: absolute; background: var(--shadow); border-radius: 12px;
            bottom: 40px; height: 12px; left: 80px; width: 350px; z-index: -1;
            animation: shadow-anima 1.2s infinite cubic-bezier(.55, .01, .16, 1.34) .1s;
        }
        .caveman { position: absolute; width: 250px; height: 300px; }
        .caveman:nth-child(1) { right: 20px; }
        .caveman:nth-child(2) { left: 20px; transform: rotateY(180deg); }

        .head { position: absolute; background: var(--hair); border-radius: 50px; height: 140px; left: 60px; top: 25px; width: 65px; }
        .head::after, .head::before { content: ""; position: absolute; background: var(--hair); border-radius: 10px; height: 20px; width: 7px; top: -8px; }
        .head::after { left: 35px; transform: rotate(20deg); }
        .head::before { left: 30px; transform: rotate(-20deg); }
        .eye { position: absolute; left: 45%; transform: translateX(-50%); background: var(--skin-1); border-radius: 50px; height: 16px; top: 40px; width: 48px; }
        .eye::after, .eye::before { content: ""; position: absolute; top: 50%; transform: translateY(-50%); background: #13242C; border-radius: 50%; height: 5px; width: 5px; }
        .eye::after { left: 5px; }
        .eye::before { right: 9px; }
        .nose {
            position: absolute; left: 45%; top: 12px; transform: translate(-50%, -50%);
            background: var(--skin-2); border-left: 8px solid rgba(19, 36, 44, .1); border-radius: 10px; height: 35px; width: 15px;
        }

        .shape { position: absolute; left: 50%; transform: translateX(-50%); border-radius: 50%; height: 140px; overflow: hidden; top: 70px; width: 140px; }
        .circle { position: absolute; border-radius: 50%; height: 60px; width: 60px; }
        .circle::after, .circle::before { content: ""; position: absolute; border-radius: 50%; height: 20px; width: 20px; }
        .circle::after { left: 50px; top: 10px; }
        .circle::before { left: 60px; top: 45px; }
        .circle:nth-child(1) { left: -12px; top: 80px; }
        .circle:nth-child(2) { right: 10px; top: 0; transform: rotate(90deg); }
        .circle:nth-child(2)::after { left: 65px; top: 10px; }
        .circle:nth-child(2)::before { display: none; }
        .caveman:nth-child(1) .shape { background: var(--cloth-1); }
        .caveman:nth-child(1) .circle, .caveman:nth-child(1) .circle::after, .caveman:nth-child(1) .circle::before { background: var(--cloth-3); }
        .caveman:nth-child(2) .shape { background: var(--cloth-2); }
        .caveman:nth-child(2) .circle, .caveman:nth-child(2) .circle::after, .caveman:nth-child(2) .circle::before { background: var(--cloth-3); }

        .arm-right {
            position: absolute; background: var(--skin-1); border-left: 8px solid rgba(19, 36, 44, .1); border-radius: 50px;
            height: 180px; left: 135px; top: 80px; transform-origin: 30px 30px; width: 60px; z-index: 1;
            animation: arm-anima 1.2s infinite cubic-bezier(.55, .01, .16, 1.34);
        }
        .club {
            position: absolute; border-bottom: 110px solid var(--wood); border-left: 10px solid transparent; border-right: 10px solid transparent;
            height: 0; left: -60px; top: 120px; transform: rotate(70deg); width: 20px; box-sizing: content-box;
        }
        .club::after, .club::before { content: ""; position: absolute; background: var(--wood); border-radius: 50%; left: 0; }
        .club::after { height: 20px; width: 20px; top: -10px; }
        .club::before { height: 40px; width: 40px; left: -10px; top: 90px; }

        .leg { position: absolute; border-radius: 10px; height: 55px; top: 200px; width: 10px; }
        .leg::after { content: ""; position: absolute; border-radius: 50%; height: 10px; left: -5px; top: 15px; width: 10px; }
        .foot { position: absolute; border-radius: 25px 25px 0 0; height: 25px; left: -38px; top: 30px; width: 50px; }
        .foot::after, .foot::before, .fingers, .fingers::after {
            position: absolute; background: var(--skin-1); border-radius: 50%; bottom: 0; height: 15px; transform-origin: bottom; width: 15px;
        }
        .foot::after { left: -6px; content: ""; }
        .foot::before { left: 8px; transform: scale(.6); content: ""; }
        .fingers { left: 15px; transform: scale(.6); }
        .fingers::after { left: 11px; content: ""; }
        .leg:nth-child(1) { background: var(--skin-3); left: 95px; }
        .leg:nth-child(1)::after, .leg:nth-child(1) .foot, .leg:nth-child(1) .foot::after { background: var(--skin-3); }
        .leg:nth-child(1) .foot::before { display: none; }
        .leg:nth-child(2) { background: var(--skin-2); left: 115px; }
        .leg:nth-child(2)::after, .leg:nth-child(2) .foot { background: var(--skin-2); }

        .caveman:nth-child(2) .arm-right { animation-delay: .6s; }
        .caveman:nth-child(2) .head { animation: head-anima 1.2s infinite cubic-bezier(.55, .01, .16, 1.34); }
        .caveman:nth-child(1) .head { animation: head-anima 1.2s infinite cubic-bezier(.55, .01, .16, 1.34) .6s; }
        .caveman:nth-child(2) .eye::after, .caveman:nth-child(2) .eye::before { animation: eye-anima 1.2s infinite cubic-bezier(.55, .01, .16, 1.34); }
        .caveman:nth-child(1) .eye::after, .caveman:nth-child(1) .eye::before { animation: eye-anima 1.2s infinite cubic-bezier(.55, .01, .16, 1.34) .6s; }

        @keyframes arm-anima { 0% { transform: rotate(0); } 100% { transform: rotate(-360deg); } }
        @keyframes head-anima { 0%, 42% { top: 25px; } 45% { top: 50px; } 100% { top: 25px; } }
        @keyframes eye-anima { 0%, 42% { height: 5px; } 45% { height: 1px; } 100% { height: 5px; } }
        @keyframes shadow-anima {
            0% { width: 350px; left: 80px; } 25% { width: 450px; left: 80px; } 50% { width: 350px; left: 80px; }
            75% { width: 450px; left: 0; } 100% { width: 350px; left: 80px; }
        }

        /* ───── Texto ───── */
        .code { font-size: 13px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--teal); }
        h1 { margin-top: 10px; font-size: clamp(28px, 4.4vw, 42px); line-height: 1.1; font-weight: 800; letter-spacing: -.02em; text-wrap: balance; }
        .lead { margin: 14px auto 0; max-width: 48ch; font-size: 17px; line-height: 1.6; color: var(--muted); }
        .actions { margin-top: 28px; display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
        .btn {
            display: inline-flex; align-items: center; gap: 8px; height: 46px; padding: 0 20px; border-radius: 12px;
            font-family: inherit; font-size: 15px; font-weight: 600; text-decoration: none; cursor: pointer;
            transition: background-color .18s ease, border-color .18s ease, box-shadow .18s ease, transform .18s ease, color .18s ease;
        }
        .btn:focus-visible { outline: 2px solid var(--blue); outline-offset: 3px; }
        .btn-primary { background: var(--blue); color: #fff; border: 1px solid transparent; }
        .btn-primary:hover { background: var(--blue-hover); box-shadow: 0 6px 20px rgba(59, 130, 246, .35); transform: translateY(-1px); }
        .btn-secondary { background: var(--surface); color: var(--text); border: 1px solid var(--border); }
        .btn-secondary:hover { border-color: var(--blue); color: var(--blue); }
        .btn svg { width: 17px; height: 17px; }
        .hint { margin-top: 22px; font-size: 14px; color: var(--muted); }
        .hint a { color: var(--blue); font-weight: 600; text-underline-offset: 3px; }
        .credit { margin-top: 36px; font-size: 11.5px; color: var(--muted); opacity: .6; }
        .credit a { color: inherit; }

        .rise { animation: rise .6s cubic-bezier(.2, .7, .2, 1) both; }
        .copy .rise:nth-child(2) { animation-delay: .06s; } .copy .rise:nth-child(3) { animation-delay: .12s; }
        .copy .rise:nth-child(4) { animation-delay: .18s; } .copy .rise:nth-child(5) { animation-delay: .24s; }
        @keyframes rise { from { opacity: 0; transform: translateY(10px); } }

        /* En pantallas pequeñas la escena se escala completa sin desbordar */
        @media (max-width: 540px) {
            .scene { transform: scale(.64); margin: -60px 0 -70px; }
        }
        @media (max-width: 380px) {
            .scene { transform: scale(.56); margin: -72px 0 -84px; }
        }
        @media (prefers-reduced-motion: reduce) {
            .rise, .arm-right, .head, .eye::after, .eye::before, .container::after { animation: none !important; }
            .btn { transition: none; }
        }
    </style>
</head>
<body>
    <header>
        <a href="{{ url('/') }}" aria-label="Ir al inicio">
            <img class="logo-light" src="/imagenes/logo.png" alt="{{ config('app.name', 'Fincconect') }}">
            <img class="logo-dark" src="/imagenes/email/logo-blanco.png" alt="{{ config('app.name', 'Fincconect') }}">
        </a>
    </header>

    <main>
        <div class="scene" aria-hidden="true">
            <div class="ghost">404</div>
            <div class="container">
                @for ($i = 0; $i < 2; $i++)
                    <div class="caveman">
                        <div class="leg"><div class="foot"><div class="fingers"></div></div></div>
                        <div class="leg"><div class="foot"><div class="fingers"></div></div></div>
                        <div class="shape"><div class="circle"></div><div class="circle"></div></div>
                        <div class="head"><div class="eye"><div class="nose"></div></div><div class="mouth"></div></div>
                        <div class="arm-right"><div class="club"></div></div>
                    </div>
                @endfor
            </div>
        </div>

        <div class="copy">
            <p class="code rise">Error 404</p>
            <h1 class="rise">Esta página se quedó en la edad de piedra</h1>
            <p class="lead rise">
                El enlace puede estar mal escrito o la página ya no existe. Si llegaste desde una reserva,
                pide a tu consultora el enlace actualizado.
            </p>
            <div class="actions rise">
                @auth
                    <a class="btn btn-primary" href="{{ route('dashboard') }}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
                        Ir a mi panel
                    </a>
                @else
                    <a class="btn btn-primary" href="{{ url('/') }}">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/></svg>
                        Ir al inicio
                    </a>
                @endauth
                <button type="button" class="btn btn-secondary" onclick="history.length > 1 ? history.back() : location.assign('{{ url('/') }}')">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
                    Volver atrás
                </button>
            </div>
            @guest
                <p class="hint rise">¿Tienes cuenta? <a href="{{ route('login') }}">Inicia sesión</a></p>
            @endguest
        </div>

        <p class="credit">Ilustración basada en un pen de <a href="https://codepen.io/SofiaSergio/" target="_blank" rel="noopener noreferrer">Sofia Sergio</a></p>
    </main>
</body>
</html>
