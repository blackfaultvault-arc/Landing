# Auditoría de código de Antigravity: fase 6 (go-live)

Informe literal del auditor (gemini-4-neon-medium), sin enlaces ni rutas locales.

=== REPORTE DE AUDITORÍA ===
- ESTADO: APROBADO CON OBSERVACIONES

- CRITERIOS EVALUADOS:
  - [x] **A1 Cabeceras (`site/public/_headers`)**: CSP estricta sin `unsafe-inline` ni `unsafe-eval` en [\_headers]. Frente a `HEAD` solo añade `https://static.cloudflareinsights.com` en `script-src` y `connect-src 'self' https://cloudflareinsights.com`, suficiente para el script externo y el beacon de Cloudflare Web Analytics (tanto vía `/cdn-cgi/rum` en `'self'` como hacia `cloudflareinsights.com`). Se conservan `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security: max-age=31536000; includeSubDomains` y `frame-ancestors 'none'` ([_headers]). La sintaxis de reglas por host `https://:project.pages.dev/*` y `https://:version.:project.pages.dev/*` ([_headers]) sigue el formato documentado de placeholders de Cloudflare Pages; su aplicación real en borde queda pendiente de verificación tras el despliegue (`curl -sI`).
  - [x] **A2 Indexación**: [Base.astro] omite `<meta name="robots">` por defecto (`noindex = false`), dejando indexables todas las páginas en `blackfault.com`. Solo [404.astro] pasa `noindex`. Las URL de `pages.dev` reciben `X-Robots-Tag: noindex` en [\_headers]. [robots.txt] permite el rastreo (`Allow: /`) y apunta a `https://blackfault.com/sitemap.xml`.
  - [x] **A3 Sin rastreadores ni terceros**: En código estático y cliente ([Base.astro], [site.js], [Player.astro]) no existen cookies, `localStorage`, `sessionStorage` ni peticiones a terceros antes de pulsar reproducir; el `<iframe>` de `youtube-nocookie.com` se crea únicamente en el evento `click` sobre `[data-play]` ([site.js]). El contenido de [privacy.astro] es coherente con el código, con Cloudflare Web Analytics inyectado por panel, con `youtube-nocookie.com` y con `contact@blackfault.com`.
  - [x] **A4 Open Graph**: [Base.astro] genera `canonical`, `og:url` y `og:image` como URLs absolutas sobre `Astro.site` (`https://blackfault.com`, [astro.config.mjs]) y procesa la imagen a `1200x630` JPEG con `og:image:width`/`height` y `twitter:card`. En [\[slug\].astro], si un short carece de `og.jpg`, `shortOgImage` evalúa a `undefined` y [Base.astro] recurre a `defaultOgBanner` (`og-banner.png`) con texto alternativo `'BlackFault banner'`, sin romper el build; cubierto además por [test-fixtures.mjs].
  - [x] **A5 `/privacy`**: Incluida en [sitemap.xml.ts] y enlazada en el pie en [Footer.astro]. Estructura semántica y accesible (`<h1>` único, 6 `<section>` con `aria-labelledby` a cada `<h2>`, incluida en [a11y.spec.ts] y [lighthouserc.json]). Sin estilos ni scripts en línea en [privacy.astro] y con `build.inlineStylesheets: 'never'` en [astro.config.mjs].
  - [x] **A6 Sin secretos, rutas locales ni datos personales en lo publicable**: `python tools/check_content.py` pasa sin hallazgos sobre 70 archivos de texto (`site/src` y `site/dist`). Ningún archivo añadido o modificado en fase 6 contiene secretos, rutas locales ni datos personales (solo `contact@blackfault.com`, público por diseño). Ver observación preexistente sobre `AGENTS.md` en el repositorio público.
  - [x] **A7 `docs/RUNBOOK.md` y `CHANGELOG.md`**: Coherentes con la configuración de Cloudflare Pages, `_headers`, `robots.txt`, el catálogo publicado y la CI, salvo imprecisiones menores listadas en observaciones.

- ANÁLISIS DE RUNTIME / TESTS:
  - **Ejecutado en esta auditoría**:
    - `git status --short` — `exit_code: 0` (14 modificados, 8 nuevos sin seguimiento, todos dentro del alcance de fase 6; sin cambios producidos por la auditoría).
    - `git diff HEAD` — `exit_code: 0` (revisado contra A1–A7).
    - `python tools/check_content.py` — `exit_code: 0` (`Content check passed: 70 text file(s) scanned.`).
  - **No ejecutado en esta auditoría** (fuera de la lista de comandos autorizados en este entorno; reportados en verde por el orquestador fuera del sandbox):
    - Tests unitarios de Python (`python -m unittest discover -s tools -p 'test_*.py'`).
    - `npm run check`, `npm run format:check`, `npm run build`, `npm run test:fixtures`, `npm run test:e2e` (Playwright 90/90) y `npm run lhci`.
    - Verificación en producción/borde de Cloudflare Pages (`curl -sI` en `blackfault.com` y `blackfault.pages.dev`, y carga real del beacon de Cloudflare Web Analytics bajo la CSP): bloqueada hasta conectar el dominio y desplegar.

- OBSERVACIONES CRÍTICAS:
  - **Sin hallazgos críticos ni bloqueantes en el diff de fase 6.**
  - **Media (preexistente en `HEAD`, fuera del diff de fase 6 — repositorio público)** — [AGENTS.md]:
    - *Evidencia*: Contiene rutas locales de Windows con nombre de usuario (`[ruta local]`, `[ruta local]`, `[ruta local]`). `tools/check_content.py` no escanea la raíz del repositorio por defecto, solo `site/src` y `site/dist`.
    - *Impacto*: No se publica en la web (`site/dist`), pero el nombre de usuario local y la estructura de disco quedan visibles en el repositorio público.
    - *Corrección recomendada*: Si se desea evitar exponer el usuario local en el repo público, sustituir las rutas absolutas por referencias genéricas (p. ej. `<youtube-repo>/AGENTS.md`).
  - **Baja (CI / Lighthouse SEO)** — [site/lighthouserc.json]:
    - *Evidencia*: `"categories:seo": ["warn", { "minScore": 0.9 }]`, mientras `performance`, `accessibility` y `best-practices` están en `"error"`.
    - *Impacto*: Una regresión de SEO por debajo de 0.90 no fallaría la CI.
    - *Corrección recomendada*: Cambiar `"warn"` a `"error"` ahora que `robots.txt` permite el rastreo y la web pasa a producción.
  - **Baja (precisión documental)** — [docs/RUNBOOK.md]:
    - *Evidencia*: La línea 11 afirma que la CI corre "on every push" y omite `npm audit --audit-level=high`; en [.github/workflows/ci.yml] solo se dispara en `push` y `pull_request` a `main`, y el paso final es `npm audit --audit-level=high` ([ci.yml]). En la línea 15, `python tools/check_content.py --dist site/dist` es redundante tras `python tools/check_content.py`, que ya escanea `site/src` y `site/dist` por defecto ([check_content.py]).
    - *Impacto*: Menor; no impide operar el runbook.
    - *Corrección recomendada*: Precisar "on every push or PR to `main`" e incluir `npm audit` en el resumen de la CI.
============================

## Nota del orquestador (09-12-2026)

La observación media sobre `AGENTS.md` no aplica: está en `.gitignore` y no forma parte del repositorio público.
