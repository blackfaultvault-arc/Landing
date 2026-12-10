# Plan del proyecto — Web de BlackFault

## Control del documento

- Proyecto: web oficial del canal de YouTube BlackFault (dominio propio)
- Ruta canónica: `docs/PLAN_PROYECTO.md`
- Estado: **Aprobado** (por el creador, 09-12-2026). Cada fase se aprueba aparte antes de ejecutarla.
- Última actualización: 09-12-2026 (fase de diseño añadida, fases renumeradas, analítica decidida)
- Responsable de aprobación: el creador del canal
- Documentos hermanos: [IDENTIDAD_VISUAL.md](IDENTIDAD_VISUAL.md), [ESTILO_EDICION_Y_CONTENIDO.md](ESTILO_EDICION_Y_CONTENIDO.md), [ESTADO_TRABAJO.md](ESTADO_TRABAJO.md), [adr/](adr/)

## 1. Objetivo y contexto

BlackFault es un canal en inglés de documentales técnicos (post-mortems de software, ciberseguridad e IA) cuyo valor diferencial son las **fuentes primarias verificables**. Cada episodio y cada short ya tienen, en `C:\BlackFault\episodes\` y `C:\BlackFault\shorts\`, una investigación con fuentes (`Sxx`) y afirmaciones verificadas (`Cxx`), textos de publicación, capítulos, subtítulos y miniaturas.

La web convierte ese trabajo en un sitio propio con tres funciones:

1. **Ficha de fuentes por vídeo** (`/ep006-heartbleed`, `/si-08-windows-49-7-days`): resumen, vídeo incrustado, capítulos, hechos frente a hipótesis y lista de fuentes con enlace. La descripción de YouTube puede remitir a ella.
2. **Página de enlaces propia** para las biografías de TikTok, Instagram y Facebook, en lugar de Linktree.
3. **Presencia profesional:** dominio, página «About» y correo de contacto con el dominio.

Lo que no busca: ser un blog con contenido distinto de los vídeos ni una plataforma con usuarios.

## 2. Usuarios y casos de uso

| Usuario | Llega desde | Quiere |
|---|---|---|
| Espectador curioso | Descripción de YouTube, comentario fijado | Comprobar una fuente o leer el documento original |
| Usuario de redes | Bio de TikTok, Instagram o Facebook | Ir al canal, ver el último vídeo o el short que acaba de ver |
| Periodista, docente o patrocinador | Búsqueda, enlace directo | Saber quién hace el canal, ver el rigor y escribir |
| Buscador (Google) | Consultas como «Heartbleed explained» | Una página indexable y útil (sobre todo en la fase diferida de artículos) |
| El creador | — | Publicar una ficha sin trabajo extra: que salga del flujo de cada episodio |

## 2.1 Resultado del refinamiento de alcance

- **Resultado concreto esperado:** sitio estático en inglés publicado en el dominio del canal, con inicio, enlaces, about y una ficha por cada vídeo publicado, generada desde datos curados de cada episodio.
- **Usuario principal:** espectador que llega desde YouTube o redes.
- **Evidencia de éxito:** las fichas de todos los vídeos publicados están en línea con todos sus enlaces de fuente respondiendo; la descripción de un vídeo nuevo enlaza su ficha; la bio de redes apunta a `/links`.
- **Restricciones no negociables:**
  - Nada que no esté en `sources.md` como `Cxx` VERIFICADA o en el texto ya publicado del vídeo. Las hipótesis se marcan como `UNCONFIRMED`, igual que en el vídeo.
  - Ninguna ruta local (`C:\`, `D:\`, `raw_evidence\`), nota interna, clave ni dato personal sale a la web.
  - Ninguna imagen generada por IA como decoración (regla del canal).
  - Sin cookies de seguimiento ni rastreadores de terceros en la versión 1.
  - Ningún agente compra, publica, despliega a producción ni cambia DNS sin autorización expresa del creador para esa acción.
- **Decisiones tomadas (08-12-2026):** idioma inglés; dominio aún no comprado; versión 1 = inicio, enlaces, about y fichas. Correo con el dominio como tarea aparte.
- **Supuestos pendientes de validar** (y consecuencia si son falsos):
  - S-1. El nombre `blackfault` está libre en `.com` y no choca con una marca registrada en tecnología. Si no: elegir otro dominio (`blackfault.tv`, `blackfault.dev`, `blackfaultfiles.com`) antes de la fase 2; no afecta al resto del plan. **Resuelto el 09-12-2026:** `blackfault.com` comprado; la búsqueda de marcas sigue pendiente.
  - S-2. La jurisdicción del creador es España/UE (RGPD). Si no: ajustar el aviso de privacidad de la fase 6.
  - S-3. El creador acepta crear cuentas gratuitas en Cloudflare y GitHub. Si no: alternativa Netlify o GitHub Pages (ADR-0001).
  - S-4. El volumen será bajo (miles de visitas al mes). Un sitio estático en CDN lo cubre de sobra; si se dispara, no cambia nada.
- **Decisiones externas pendientes y responsable:** dominio y registrador (creador), proveedor de correo (creador), si se usa analítica sin cookies (creador).
- **Naturaleza y escala:** sitio web estático de solo lectura; sin cuentas de usuario, formularios ni base de datos en la versión 1.
- **Datos sensibles y jurisdicción:** ninguno recogido en la versión 1. El correo de contacto se publica como enlace `mailto:` (o protegido contra recolección). Newsletter (diferida) sí recoge correos → requiere aviso de privacidad y proveedor conforme.
- **Infraestructura destino:** CDN de sitio estático (Cloudflare Pages por defecto, ADR-0001), con dominio en un registrador a precio de coste.

## 3. Alcance

| Capacidad | Estado | Resultado para el usuario | Evidencia de aceptación | Motivo |
|---|---|---|---|---|
| Inicio (`/`) | Incluido | Saber qué es el canal y ver el último vídeo | Página en línea, Lighthouse ≥ 90 en las 4 categorías | Base |
| Enlaces (`/links`) | Incluido | Hub para las bios de redes | Todos los enlaces responden; usable en móvil a 360 px | Sustituye a Linktree |
| About (`/about`) | Incluido | Quién hace el canal, método y contacto | Texto aprobado por el creador | Credibilidad |
| Ficha por episodio (`/epNNN-slug`) | Incluido | Fuentes, capítulos, hechos/hipótesis, vídeo | Cada afirmación trazable a una `Cxx`; auditoría de Antigravity aprobada | Valor diferencial |
| Ficha por short (`/si-NN-slug`) | Incluido | Fuentes del short | Igual que la anterior | Igual |
| Índice de vídeos (`/videos`) | Incluido | Lista filtrable por tipo (episodio/short) | Lista generada, sin enlaces rotos | Navegación |
| Método (`/method`) | Incluido | Cómo se verifican las fuentes y qué significa `UNCONFIRMED` | Coherente con `AGENTS.md` del canal | Explica el rigor |
| Correo con el dominio | Incluido (tarea aparte, fase 0) | Contacto profesional | Un correo de prueba entra y se responde | Credibilidad |
| RSS / sitemap / Open Graph | Incluido | Compartir con buena tarjeta y ser indexado | Validadores de OG y sitemap sin errores | SEO básico |
| Artículos desde transcripciones | Diferido (fase 8) | Leer el episodio como texto | — | Más trabajo; versión 2 |
| Versión en español | Diferido | — | — | Decisión del 08-12-2026: solo inglés |
| Newsletter | Diferido (fase 9) | Suscribirse | — | Recoge datos personales; requiere aviso legal |
| Comentarios, cuentas, buscador con servidor | Excluido | — | — | Sin backend en la versión 1 |
| Tienda, patrocinios, donaciones | Excluido | — | — | Fuera del objetivo actual |

## 4. Requisitos

### Funcionales

- RF-1. Cada ficha se genera desde un archivo de datos curado por vídeo (`web_card.json`, ver §9). Nunca se analiza `sources.md` en bruto en el momento del build.
- RF-2. La ficha muestra: título publicado, fecha, vídeo de YouTube incrustado (modo `youtube-nocookie`), resumen, capítulos con enlace al minuto, sección «Facts and hypotheses», fuentes `[S01]…` con título, editor, fecha y URL (y copia archivada si existe), y créditos de música.
- RF-3. Un vídeo no aparece en la web hasta que el creador marca `published: true` y aporta su URL de YouTube.
- RF-4. Las hipótesis se presentan con el mismo código visual que en el vídeo: línea discontinua gris y etiqueta `UNCONFIRMED`.
- RF-5. `/links` lista: canal de YouTube, último episodio, último short, TikTok, Instagram, Facebook y correo.
- RF-6. Páginas 404 propia, `robots.txt`, `sitemap.xml`, RSS de vídeos y metadatos Open Graph y Twitter por página (imagen = miniatura del vídeo, que es obra propia).

### No funcionales

- RNF-1. Rendimiento: Lighthouse móvil ≥ 90 en rendimiento, accesibilidad, buenas prácticas y SEO; sin JavaScript obligatorio para leer una ficha.
- RNF-2. Accesibilidad: WCAG 2.2 AA (contraste ≥ 4,5:1 en texto normal; foco visible; navegación por teclado; `alt` en imágenes; el vídeo incrustado con título).
- RNF-3. Seguridad: cabeceras CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy` y `frame-ancestors` (§10).
- RNF-4. Privacidad: sin cookies propias ni de terceros en la versión 1 (el incrustado usa `youtube-nocookie` y se carga tras un clic: «facade»).
- RNF-5. Mantenimiento: añadir un vídeo = añadir un `web_card.json` y sus imágenes, y hacer build. Sin tocar plantillas.
- RNF-6. Coste: dominio (~10–15 €/año) y, si se elige, correo. Hosting gratuito.

#### Rendimiento

- Carga esperada: baja (estimación: miles de visitas/mes); sin requisito de negocio formal.
- Latencia: servida desde CDN; objetivo LCP < 2,5 s en móvil 4G (umbral «bueno» de Core Web Vitals).
- Throughput, tolerancia de errores: no aplica más allá de lo que ofrece la CDN.
- Medición: Lighthouse en CI y PageSpeed Insights tras el go-live.
- Escenario representativo: ficha de EP006 abierta desde móvil.
- Criterio de aceptación: RNF-1.

## 5. Restricciones y supuestos

- El canal y su flujo de producción viven en `youtube/` (proyecto local del canal) (reglas en su `AGENTS.md`). Este proyecto **lee** sus datos, nunca los modifica salvo en la fase 7, con aprobación aparte.
- Repositorio git creado en la fase 2 (09-12-2026) y enlazado a `blackfaultvault-arc/Landing`. Cada commit o push sigue necesitando la autorización del creador.
- Las cuentas (registrador, Cloudflare, GitHub, correo) las crea y paga el creador. Los agentes no introducen contraseñas ni datos de pago.

## 6. Alternativas evaluadas y decisiones

| Decisión | Alternativas | Elección | Motivo | Estado |
|---|---|---|---|---|
| Tipo de sitio | CMS (WordPress, Ghost), constructor (Carrd, Framer), sitio estático generado | **Estático generado** | Gratis, rápido, sin superficie de ataque, los datos ya existen en archivos | Propuesta (ADR-0001) |
| Generador | Astro, Hugo, Eleventy, Next.js estático | **Astro** | Colecciones de contenido con esquema validado (encaja con `web_card.json`), cero JS por defecto, componentes cómodos | Propuesta (ADR-0001) |
| Hosting | Cloudflare Pages, Netlify, GitHub Pages, Vercel | **Cloudflare Pages** | Gratis, CDN, cabeceras por archivo `_headers`, analítica sin cookies opcional, mismo proveedor que DNS y correo | Propuesta (ADR-0001) |
| Registrador | Cloudflare Registrar, Porkbun, Namecheap | **Cloudflare Registrar** (alternativa Porkbun) | Precio de coste sin subidas al renovar; DNS ya integrado | Hecho: `blackfault.com`, 09-12-2026 |
| Correo | Cloudflare Email Routing (solo recibir, reenvía a Gmail) + «enviar como» desde Gmail; Zoho Mail gratis; Google Workspace (de pago) | **Email Routing + Gmail** para empezar | Gratis; se puede migrar sin cambiar la dirección | Recepción hecha el 09-12-2026; falta SMTP de salida para «enviar como» |
| Origen de los datos de la ficha | Analizar `sources.md` en el build; archivo curado `web_card.json` por vídeo | **`web_card.json` curado** | Los `sources.md` tienen formatos distintos entre episodios y contienen rutas y notas internas (se midieron 1–19 rutas por archivo) | Propuesta (ADR-0002) |
| Idioma | Inglés; bilingüe; inglés y luego español | **Inglés** | Mismo público que los vídeos | Aprobada por el creador, 08-12-2026 |
| Analítica | Ninguna; Cloudflare Web Analytics (sin cookies); Google Analytics 4; Microsoft Clarity; Umami propio | **Cloudflare Web Analytics** desde el go-live; **Umami** (sin cookies, en el VPS) solo si los datos muestran que hacen falta eventos | GA4 y Clarity usan cookies (banner obligatorio en la UE), los bloquean los bloqueadores habituales del público del canal y las grabaciones de sesión chocan con el tono de privacidad del canal | Aprobada por el creador, 09-12-2026 |

## 7. Fundamentos y entorno (Día 0) [Capa 1]

- **Git:** repositorio en GitHub (privado o público, lo decide el creador), trunk-based con `main` protegida; Conventional Commits; sin atribución de IA en commits.
- **Hooks locales:** formateo (Prettier), `astro check`, detección de secretos (Gitleaks) y un validador propio que rechaza rutas locales (`[A-Z]:\\`, `raw_evidence`) en `src/content/`.
- **Contenerización:** `No aplica`: sitio estático sin servidor; el build corre en Node en local y en Cloudflare Pages.
- **Configuración:** `.env.example` solo con variables públicas (`SITE_URL`, `YOUTUBE_CHANNEL_URL`); no hay secretos en tiempo de build. Versiones de Node y Astro fijadas (`.nvmrc`, lockfile) y elegidas en la fase 2 con la documentación vigente (Context7).

## 8. Arquitectura y módulos [Capa 2]

```mermaid
flowchart LR
  subgraph Canal["Proyecto del canal (solo lectura)"]
    S["episodes/EPxxx/ y shorts/SI-xx/\n sources.md · description.md · chapters.txt · miniaturas"]
  end
  S -->|"Claude cura (fase 4/7)"| W["web_card.json por vídeo\n+ miniatura optimizada"]
  W --> V["Validador de esquema\n(zod de Astro + lint de rutas)"]
  V --> A["Astro build\n(colecciones de contenido)"]
  A --> D["dist/ estático"]
  D --> CF["Cloudflare Pages + _headers"]
  CF --> U["Visitante"]
  CF -.->|"facade: clic"| YT["youtube-nocookie.com"]
```

Estructura prevista:

```text
LandingBlackfault/
├── AGENTS.md  CLAUDE.md  README.md
├── docs/  (este plan, identidad, estilo, estado, adr/, architecture/)
├── assets/branding/  (logo.svg, avatar, banner: copias de referencia)
├── tools/export_card.py      # ayuda a preparar web_card.json desde un episodio (sin publicar nada)
├── tools/check_content.py    # rechaza rutas locales, Cxx no VERIFICADAS, URLs rotas
└── site/                     # proyecto Astro
    ├── src/content/videos/<id>/web_card.json + thumb.webp
    ├── src/content.config.ts # esquema
    ├── src/layouts/ src/components/ src/pages/
    ├── src/styles/tokens.css # paleta y tipografía del canal
    └── public/_headers  public/fonts/ (WOFF2 autoalojadas, OFL)
```

- **Diagramas Mermaid** en `docs/architecture/` (contexto y flujo de datos, el de arriba) — fase 2.
- **ADRs:** `0001-sitio-estatico-astro-cloudflare.md`, `0002-web-card-curado.md` (borradores en `docs/adr/`).

## 9. Datos, API e integraciones [Capa 2]

- **Base de datos:** `No aplica` (contenido en archivos versionados).
- **Esquema de `web_card.json`** (borrador; se fija en la fase 4):

```json
{
  "id": "EP006",
  "slug": "ep006-heartbleed",
  "kind": "episode",
  "published": true,
  "title": "título exacto publicado en YouTube",
  "date": "2026-12-08",
  "youtube_id": "XXXXXXXXXXX",
  "duration": "7:24",
  "summary": "2–3 frases, iguales o más prudentes que la descripción publicada",
  "chapters": [{"t": "0:00", "title": "..."}],
  "facts_from": "6:10",
  "hypotheses": [{"text": "...", "claim": "C27", "note": "UNCONFIRMED"}],
  "sources": [{"id": "S01", "title": "...", "publisher": "...", "date": "2014-04-07", "url": "https://...", "archive_url": "https://web.archive.org/..."}],
  "credits": ["Music: ... CC BY 4.0 ..."],
  "thumbnail": "thumb.webp",
  "related": ["SI-08"]
}
```

- Reglas del esquema: `url` y `archive_url` solo `https://`; `hypotheses[].claim` debe existir; ningún campo contiene rutas de disco; `title` y `summary` ≤ 100/400 caracteres.
- **Integraciones:** YouTube solo como incrustado en clic (sin API ni claves). Sin API propia: `No aplica` OpenAPI.
- **Backups:** el repositorio es la copia; además la carpeta del proyecto se sincroniza con Google Drive como el resto (la carpeta de Google Drive del creador).

## 10. Seguridad y privacidad [Capa 4]

- **Modelo de amenazas breve:**
  - Activos: reputación del canal (exactitud de las fichas), dominio y DNS, cuentas (registrador, Cloudflare, GitHub, correo).
  - Actores: suplantadores (phishing con dominios parecidos), secuestro de cuentas, contenido erróneo publicado por descuido.
  - Superficies: panel del registrador y de Cloudflare, repositorio, contenido de terceros incrustado (YouTube), enlaces salientes.
- **Controles transversales:** CSP estricta (`default-src 'self'`; `frame-src https://www.youtube-nocookie.com`; `img-src 'self' https://i.ytimg.com`), HSTS (con `includeSubDomains`; `preload` solo tras confirmar), `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'`, `Permissions-Policy` mínima. Enlaces externos con `rel="noopener noreferrer"`.
- **Identidad y acceso:** 2FA (preferible llave o app, no SMS) en registrador, Cloudflare, GitHub y correo; bloqueo de transferencia del dominio activado; renovación automática; DNSSEC activado.
- **Correo:** registros SPF, DKIM y DMARC (empezar en `p=none` con informes, subir a `quarantine`), para que nadie envíe correos falsos en nombre del dominio.
- **Integridad de contenido:** `check_content.py` en CI; auditoría de Antigravity de las fichas contra `sources.md`.
- **Cadena de suministro:** lockfile, Dependabot, `npm audit` y Semgrep en CI; dependencias mínimas.

| Control | Aplica | Fase | Prueba |
|---|---|---|---|
| Cabeceras de seguridad (CSP, HSTS, etc.) | Sí | 5 | `curl -I` y securityheaders.com con nota A o superior |
| Rate limiting | No aplica: sin endpoints dinámicos; la CDN absorbe el tráfico | — | — |
| CORS | No aplica: sin API | — | — |
| CSRF | No aplica: sin formularios ni sesiones en la versión 1 (vuelve a aplicar en la newsletter) | 8 | — |
| XSS | Sí: el contenido de `web_card.json` se escapa siempre (sin `set:html`) | 3 | Test con un título que contiene `<script>` |
| Hashing, tokens, RBAC | No aplica: sin cuentas | — | — |
| Validación de entrada | Sí: esquema de contenido en el build | 3 | Build falla con un `web_card.json` inválido |
| Secretos | Sí: ninguno en el repo; Gitleaks | 1 | Gitleaks en hook y CI |
| 2FA y bloqueo de dominio | Sí | 0 | Captura o confirmación del creador |
| SPF/DKIM/DMARC | Sí | 0 | Cabeceras de un correo de prueba con `pass` |
| Rutas locales fuera de la web | Sí | 1 y 3 | `check_content.py` sobre `src/` y sobre `dist/` |

## 11. Estrategia de pruebas y observabilidad [Capa 5]

- **Unitarias:** `tools/check_content.py` y `tools/export_card.py` (pytest).
- **Integración:** build completo con todas las fichas; `astro check`; comprobación de enlaces internos y externos (lychee) con informe, no bloqueante para externos caídos temporalmente.
- **E2E:** Playwright en el happy path: inicio → ficha de EP006 → clic en fuente; `/links` en viewport de 360 px; vídeo carga solo tras clic.
- **Accesibilidad y rendimiento:** Lighthouse CI con umbrales de RNF-1; axe en Playwright.
- **Observabilidad:** el sitio no tiene servidor propio; registros de build de Cloudflare Pages; analítica sin cookies si el creador la aprueba. Health check: `No aplica` (estático). Vigilancia externa opcional desde el VPS del creador (fase 10).

## 12. Documentación, CI/CD y despliegue [Capas 1 y 6]

- **CI (GitHub Actions o build de Cloudflare):** instalar con lockfile → `astro check` → `check_content.py` → tests → build → Lighthouse CI → Semgrep/`npm audit`.
- **Despliegue:** cada rama genera una vista previa en `*.pages.dev`; `main` despliega a producción **solo** tras la aprobación del creador de esa fase. Rollback: «Rollback» de Cloudflare Pages al despliegue anterior (un clic) o revert del commit.
- **Documentación:** `README.md` (cómo añadir un vídeo en 5 pasos), `CHANGELOG.md`, runbook de despliegue y rollback en `docs/RUNBOOK.md` (fase 6).

## 13. Legal y salida a producción (Go-Live) [Capa 6]

> [!IMPORTANT]
> Los textos legales de este plan son borradores técnicos. No se declara cumplimiento normativo sin la revisión de un profesional jurídico.

- **Aviso legal y privacidad:** página `/privacy` breve: qué no se recoge (sin cookies, sin formularios), qué mide Cloudflare Web Analytics (visitas agregadas, sin identificar a nadie), qué hace YouTube al reproducir el vídeo y el correo de contacto. Si el creador está en España, valorar con revisión humana si aplica el aviso legal de la LSSI (datos identificativos del titular) y cómo cumplirlo sin exponer su domicilio.
- **Decisión sobre el aviso legal (creador, 09-12-2026):** se lanza solo con `/privacy` y el correo de contacto, sin aviso legal ni datos del titular, porque el canal aún no está monetizado. **Condición:** antes de activar la monetización en YouTube (o cualquier ingreso en la web), consultar con una gestoría si la LSSI obliga a un aviso con nombre, NIF y domicilio, y qué dirección se puede usar.
- **Derechos:** miniaturas, textos y escenas son obra propia; capturas de fuentes de terceros **no** se suben a la web en la versión 1 (solo enlaces). Las atribuciones de música CC BY se repiten en la ficha.
- **Checklist de salida:** fichas auditadas, cabeceras A o superior, Lighthouse ≥ 90, enlaces verificados, `/links` probado en móvil, DNS con DNSSEC, correo con SPF/DKIM/DMARC en `pass`, runbook escrito.

## 14. Fases

Estado: fase 0 **en curso**; fases 1–10 **pendientes de aprobación**, cada una por separado. Orden previsto: 1 (diseño) → 2 (Día 0) → 3 (implementación del diseño) → 4 (piloto EP006) → 5 (catálogo) → 6 (go-live) → 7 (integración); 8–10 son diferidas u opcionales. Ruta por tamaño y riesgo (`agent-continuity`): Standard con riesgo normal salvo donde se indica; Antigravity audita en las fases 5 y 6.

### Fase 0: Dominio, cuentas y correo (la ejecuta el creador; Claude guía)

- Objetivo: tener el dominio comprado y protegido, y un correo que funcione.
- Dependencias: ninguna.
- Entregables: dominio registrado; 2FA en registrador, Cloudflare y Gmail; bloqueo de transferencia, renovación automática y DNSSEC; Email Routing `contact@` → Gmail con «enviar como»; SPF, DKIM y DMARC; nota en `ESTADO_TRABAJO.md` con el dominio elegido (nunca contraseñas).
- Pasos previos: comprobar disponibilidad de `blackfault.com` y alternativas; buscar «BlackFault» en las bases de marcas (EUIPO, OEPM y USPTO) y en tiendas de apps/redes, para no chocar con otra marca.
- Criterios de aceptación: un correo externo llega a `contact@` y la respuesta enviada «como» `contact@` llega con SPF y DKIM `pass`.
- Pruebas: envío y respuesta reales; `dig` de los registros MX, TXT y DS.
- Riesgos: dominio ocupado (S-1); phishing de «renovación» del registrador (solo pagar desde el panel).
- Reversión: no aplica (la compra no se deshace; el dominio puede no usarse).
- DoD: [ ] correo probado · [ ] 2FA, bloqueo y DNSSEC confirmados por el creador · [x] dominio y decisiones anotados en `ESTADO_TRABAJO.md` y en la tabla del §6.
- Estado (09-12-2026): **en curso**. Hecho y verificado por API: dominio en Cloudflare Registrar con renovación automática y bloqueo; Email Routing `contact@` → Gmail; SPF, DKIM y DMARC (`p=quarantine`) publicados; DNSSEC solicitado (`pending`). Falta: DNSSEC `active`, prueba real de correo, 2FA confirmada, búsqueda de marcas y SMTP de salida para «enviar como».

### Fase 1: Dirección de diseño (web-design-director)

- Objetivo: ver cómo quedará la web **antes** de escribir el sitio, y que el creador apruebe una dirección visual concreta.
- Dependencias: ninguna; puede ir en paralelo al resto de la fase 0. No necesita repositorio ni Astro.
- Método: skill `web-design-director`, en sus seis pasos.
  1. **Brief** (`design-brief`): ancla de propósito. Qué es: el archivo de fuentes de un canal de ciberseguridad. Para quién: espectadores que quieren comprobar lo que oyen en el vídeo. Acción principal: abrir la ficha y la fuente. Categoría vecina con la que no confundirse: un blog de noticias de seguridad o una web de consultoría.
  2. **Referencia**: la marca propia, [IDENTIDAD_VISUAL.md](IDENTIDAD_VISUAL.md), convertida en `DESIGN.md` de referencia; paleta y tipografía fijas (`--keep palette,type`).
  3. **Dirección de arte** (`taste-skill`): idea sacada del propio contenido (las fuentes, `UNCONFIRMED`, el estilo de animación v8 del canal), la «cosa viva» hecha con datos reales de una ficha y sin imágenes de relleno. Variante de tono candidata: `brutalist-skill` (técnico, crudo, tipo terminal); se decide en el brief.
  4. **Estructura y accesibilidad** (`ui-ux-pro-max`) y estándares nativos (`modern-web-guidance`).
  5. **Sistema fusionado**: `design-system/blackfault/DESIGN.md` con tokens semánticos y su origen.
  6. **Prototipo** HTML autocontenido verificado en navegador real.
- Entregables: el `DESIGN.md` fusionado y un prototipo navegable de **inicio, ficha de episodio (EP006) y `/links`**, a 1440, 768 y 390 px, publicado como Artifact privado para revisarlo. Cierra las dos decisiones abiertas de [IDENTIDAD_VISUAL.md](IDENTIDAD_VISUAL.md): la tipografía del texto de lectura y si hace falta modo claro.
- Reglas de contenido que aplican ya al prototipo: textos de la ficha EP006 tomados solo de su descripción publicada y de `Cxx` VERIFICADAS (o marcados como texto de muestra); sin imágenes generadas por IA; sin fotos de stock ni capturas de terceros: solo logo, miniaturas y escenas propias del canal; ninguna ruta local.
- Criterios: prueba de los 5 segundos superada (se entiende qué es y para quién sin confundirse con la categoría vecina); `lint.mjs` e `inspect.mjs` de taste sin `FAIL`; contraste AA de todos los pares con `check_contrast.py`; foco visible y usable a 360 px; **aprobación expresa del creador** de la dirección (puede pedir hasta tres rondas de cambios).
- Pruebas: las de la skill (lint, inspector con capturas, crítica, contraste) y Playwright para teclado y consola.
- Riesgos: estética «hacker» de cliché (código verde cayendo, capuchas) → prohibido por la identidad del canal; texto monoespaciado ilegible → se prueba con párrafos reales de una ficha.
- Reparto: Claude dirige y produce el diseño (es entregable de diseño, no código del sitio). Llevarlo al sitio es la fase 3, que implementa Codex.
- Reversión: no aplica; si no convence, se redibuja la dirección.
- Estado: **cerrada el 09-12-2026**; diseño aprobado por el creador en la ronda 3. `lint.mjs` e `inspect.mjs` de taste no se ejecutaron (no existen en la instalación); se verificó con navegador real y `check_contrast.py`.
- DoD: [x] `DESIGN.md` fusionado · [x] prototipo de las tres páginas con capturas · [x] comprobaciones con resultado real · [x] aprobación del creador anotada en `ESTADO_TRABAJO.md` · [x] `IDENTIDAD_VISUAL.md` actualizada si el diseño cerró alguna decisión.

### Fase 2: Día 0 del sitio

- Objetivo: esqueleto Astro desplegado en una URL de vista previa `*.pages.dev`, con CI y controles de higiene.
- Dependencias: S-3 (cuentas). Puede empezar antes que la fase 0 sin dominio.
- Entregables: `git init` (con autorización) enlazado a `blackfaultvault-arc/Landing`, proyecto `site/` con versiones fijadas, `tokens.css` generado desde el `DESIGN.md` aprobado en la fase 1 y fuentes WOFF2 autoalojadas, proyecto de Cloudflare Pages conectado al repositorio, `check_content.py` mínimo, hooks, CI, `docs/architecture/` y ADR-0001 aceptado.
- Criterios: build limpio; página de prueba con la paleta y el logo; Gitleaks y `check_content.py` en verde.
- Pruebas: `npm run build`, `astro check`, `python -m unittest` sobre `tools/`, CI verde.
- Riesgos: elección de versiones desactualizada → consultar Context7 al empezar.
- Reversión: borrar el proyecto de Pages; el repositorio no afecta a nada más.
- DoD: [x] build y CI en verde · [x] Gitleaks y rechazo de rutas locales probados · [x] README, diagramas y ADR-0001 actualizados.
- Comando: `$plan-driven-development Ejecuta únicamente la fase 2 aprobada de docs/PLAN_PROYECTO.md.`
- Estado (09-12-2026): **cerrada, aprobada por el creador el 09-12-2026**. Esqueleto en `main` (Astro 7.4.14, Node 26, TypeScript 6.0.3 porque `@astrojs/check` 0.9.12 no admite la 7). Las pruebas de `tools/` usan `unittest` de la biblioteca estándar en lugar de pytest, para no añadir dependencias. CI de GitHub Actions en verde. Proyecto `blackfault` de Cloudflare Pages conectado a `main`: vista previa en `https://blackfault.pages.dev` con CSP, HSTS, nosniff, Referrer-Policy y Permissions-Policy comprobadas con `curl -I`; fuentes servidas como `font/woff2`; `robots.txt` bloquea el rastreo hasta el go-live.

### Fase 3: Implementación del diseño aprobado

- Objetivo: llevar al sitio el diseño aprobado en la fase 1, para que la web se reconozca como BlackFault a primera vista.
- Dependencias: fases 1 (diseño aprobado) y 2.
- Entregables: componentes Astro fieles al prototipo y al `DESIGN.md` de la fase 1 (sin rediseñar; cualquier desviación se anota y la aprueba el creador); componentes base (cabecera con cubo, «terminal» de portada, tarjeta de vídeo, lista de fuentes, bloque `UNCONFIRMED`); páginas `/`, `/about`, `/method`, `/links`, 404.
- Criterios: comparación visual con las capturas del prototipo a 1440, 768 y 390 px; cumple [IDENTIDAD_VISUAL.md](IDENTIDAD_VISUAL.md); contraste AA comprobado; usable a 360 px.
- Pruebas: Playwright + axe; Lighthouse ≥ 90.
- Riesgos: el estilo «terminal» puede volverse ilegible → texto de lectura en Barlow a 17 px (decidido en la fase 1).
- Reversión: revert de la rama.
- DoD: [x] páginas y tests · [x] CSP compatible con lo implementado (sin `unsafe-inline`) · [x] desviaciones respecto al prototipo anotadas y aprobadas.
- Estado (09-12-2026): **cerrada, aprobada por el creador con sus desviaciones el 09-12-2026**. Páginas `/`, `/method`, `/about`, `/links` y 404 en `https://blackfault.pages.dev`. Playwright + axe: 36/36 en verde a 1440, 768 y 390 px y a 360 px. Lighthouse en el sitio publicado: rendimiento 0.98–1.00 y accesibilidad y buenas prácticas en 1.00; el SEO solo avisa por el `noindex` de la vista previa. Lighthouse en la CI: 3 mediciones con la mediana; la CI completa está en verde. Desviaciones respecto al prototipo, para aprobar: la acción «Latest: Heartbleed» y «Open the file» apuntan a `/#latest` hasta que exista la ficha (fase 4); las listas de vídeos van dentro de un `div` con `role="tabpanel"` (accesibilidad); en la 404, el título se reduce por debajo de 380 px y los enlaces llevan colores con contraste AA; «Skip to content» en `/links`; miniaturas en AVIF/WebP; el contador ya no puede dar valores negativos. Los datos de los vídeos son de vista previa (`site/src/data/preview.ts`) hasta la fase 4; la URL del canal y las redes siguen marcadas como muestra.

### Fase 4: Esquema de ficha y piloto EP006

- Objetivo: una ficha real completa, la de EP006 Heartbleed.
- Dependencias: fase 3.
- Entregables: esquema de contenido; `export_card.py` (prepara un borrador de `web_card.json` a partir de `title.md`, `description.md` y `chapters.txt`, dejando las fuentes para curar); `web_card.json` de EP006 curado por Claude a mano contra `sources.md`; plantilla de ficha.
- Criterios: build falla con datos inválidos; ningún texto de la ficha va más allá de la descripción publicada o de una `Cxx` VERIFICADA; enlaces de fuentes responden.
- Pruebas: pytest del exportador y del validador; test XSS; Playwright de la ficha.
- Riesgos: divergencia entre título publicado y `title.md` → el creador confirma el título final y el ID de YouTube.
- Reversión: retirar la ficha (`published: false`).
- DoD: [x] ficha EP006 en vista previa con tests · [x] escape y validación probados · [x] ADR-0002 aceptado y README con «cómo añadir un vídeo» · [x] aprobación del creador (09-12-2026).
- Estado (09-12-2026): **cerrada, aprobada por el creador con sus desviaciones**. Ficha en `/videos/ep006-heartbleed/` (7 afirmaciones, 1 hipótesis UNCONFIRMED, 17 fuentes) curada contra `sources.md`; esquema estricto con reglas R-src, R-evid y R-https; `test:fixtures` (XSS escapado y 6 casos inválidos que rompen el build); `export_card.py`, `check_links.py` y pruebas Python; Playwright 51/51; Lighthouse de la ficha 0.97/1/1. Pendiente del creador: título publicado final y ID de YouTube (hoy `title_confirmed: false` y `youtube_id: null`, la ficha muestra «Video link coming soon»). Desviaciones: S12 enlaza la copia archivada en https (el original solo sirve http); campo `headline` para el titular corto del prototipo; la cabecera mantiene «Latest: Heartbleed» en lugar de «Watch on YouTube» hasta tener el ID.

### Fase 5: Fichas de todo el catálogo publicado

- Objetivo: fichas de EP001–EP006 y de los shorts SI publicados, más `/videos` y RSS.
- Datos confirmados por el creador (09-12-2026, leídos de YouTube Studio, Instagram y TikTok):
  - Canal `https://www.youtube.com/@BlackFaultLogs`; Instagram `@blackfault.vault`; TikTok `@blackfault2`.
  - Episodios publicados: EP001 `yoMAt0cGcR0` (23-10), EP002 `3CCY3P2AHtM` (26-10), EP003 `2EsT4VuE4DY` (28-10), EP004 `mebMaGZsBvA` (04-11), EP005 `dCHjBOJu3FA` (11-11), EP006 `_T3taSYrRUc` (09-12). EP007 sin publicar.
  - Shorts independientes: el creador descarta SI-01 y SI-02 en la web y numera desde 1: SI-03 → Short 01 (`dfs5uuxuJvA`, 06-11), SI-04 → Short 02 (`ryoZATGxOTA`, 09-11), SI-05 → Short 03 (`OpW96g3B0mU`, 14-11), SI-06 → Short 04 (`mng9mqfSOJc`, 16-11). SI-07 y SI-08 sin publicar; cuando salgan serán Short 05 y 06.
  - Los shorts recortados de episodios no tienen ficha propia: remiten a la ficha de su episodio.
- Dependencias: fase 4; el creador aporta qué vídeos están publicados y sus IDs.
- Entregables: un `web_card.json` por vídeo publicado; índice; RSS; sitemap.
- Criterios: auditoría editorial de Antigravity (`--kind writing`) de todas las fichas contra sus `sources.md`, APROBADO o con observaciones; cero rutas locales en `dist/`.
- Riesgo: alto volumen de curación → por lotes de 2–3 episodios.
- Reversión: `published: false` por ficha.
- DoD: [x] fichas y tests · [x] `check_content.py` sobre `dist/` en verde · [x] informe de auditoría guardado en `docs/audits/`.
- Estado: **cerrada y aprobada por el creador el 09-12-2026**.
  - Fichas: EP001–EP006 y Short 01–04, todas publicadas (`kind: short`, `short_number` obligatorio en shorts; los shorts pueden ir sin capítulos). En la web los shorts se muestran como «Short NN», nunca por su id de canal.
  - Código (Codex, 1 encargo y 3 correcciones): redes reales en `/links`, índice `/videos/`, «Latest» en cabecera y «Watch on YouTube» en la ficha del último episodio, `rss.xml` y `sitemap.xml` sin dependencias (robots sigue `Disallow: /` hasta el go-live), `check_content.py --dist` en CI, regla `R-hyp` (claims `H\d+` con estado `UNCONFIRMED` solo en hipótesis), ficha de short sin paneles vacíos y con portada vertical completa.
  - Auditoría editorial (Antigravity, `gemini-4-neon-medium`): lote 1 RECHAZADO en el ciclo 1 (1 Alto aceptado: la hipótesis de systemd de EP001 pasa a citar H3; 1 Alto rechazado: el S12 de EP006 usa la copia `https:` archivada, desviación aprobada en la fase 4) y APROBADO en el ciclo 2; lote 2 APROBADO CON OBSERVACIONES, con todos los hallazgos aplicados. Informes en `docs/audits/fase5-*.md`.
  - Duraciones como las muestra YouTube (minutos y segundos truncados): EP002 11:37, EP006 7:23.
  - Comprobaciones finales: tests de Python, `check_content.py` (fuente y `dist/`), `npm run check`, `format:check`, `build`, `test:fixtures` y Playwright (81/81) en verde; Lighthouse sin fallos (avisos de SEO por `noindex` previo al go-live, ya presentes en la fase 4).

### Fase 6: Go-live (riesgo alto: cambia DNS público)

- **Estado: aprobada por el creador (09-12-2026).** `blackfault.com` conectado a Pages, HTTPS forzado y Cloudflare Web Analytics activa (autorizado por el creador). Verificado: auditoría de código aprobada con observaciones (`docs/audits/fase6-codigo.md`), securityheaders A+, Lighthouse en producción 98–100, DNSSEC activo. Prueba de rollback superada en producción. Correo entrante a `contact@` y `/links` en móvil comprobados. Pendiente fuera de la fase: envío como `contact@` desde Gmail.

- Objetivo: el sitio en el dominio, seguro y medido.
- Dependencias: fases 0 y 5.
- Entregables: dominio conectado a Pages, `_headers`, `/privacy`, OG por página, Cloudflare Web Analytics activado (sin cookies; la CSP permite solo su script y su endpoint), `docs/RUNBOOK.md`.
- Criterios: checklist del §13 completo; auditoría de Antigravity (`--kind code`) de cabeceras, CSP y ausencia de rastreadores.
- Pruebas: securityheaders.com ≥ A; Lighthouse en producción; prueba de rollback en vista previa.
- Reversión: desconectar el dominio de Pages o rollback de despliegue.
- DoD: [x] en línea y probado · [x] cabeceras y auditoría aprobadas · [x] runbook y CHANGELOG.
- Después (lo hace el creador): cambiar las bios de redes a `/links`; añadir «Sources: blackfault.xxx/epNNN» en las descripciones nuevas (y, si quiere, en las antiguas).

### Fase 7: Integración en el flujo del canal

- Objetivo: que cada vídeo nuevo genere su `web_card.json` sin trabajo extra.
- Dependencias: fase 6. **Toca otro proyecto** (`youtube/.claude/skills/bf-auditoria-final` y `bf-short-independiente`): requiere aprobación aparte.
- Entregables: paso nuevo en esas skills: «redactar `06_publish/web_card.json` y validarlo con `check_content.py`»; Antigravity lo incluye en su auditoría final.
- Criterios: el siguiente episodio (EP007) sale con su ficha el día de publicación.
- DoD: [ ] ficha de EP007 publicada con el vídeo · [ ] control de contenido en verde · [x] skills y `AGENTS.md` del canal actualizados.
- **Estado (09-12-2026): en curso.** Skills y `AGENTS.md` del canal actualizados. Desviación: la ficha se valida con `tools/validate_card.py` (nuevo), porque `check_content.py` no comprueba el esquema ni la compilación. Se cierra cuando EP007 salga con su ficha. La portada sale de las fichas (probado simulando EP007 y un short nuevo): publicar un vídeo no exige tocar código.

### Ciclo por vídeo (recurrente, desde la fase 7)

Se repite con cada episodio y cada short independiente, sin aprobar una fase nueva; solo el push necesita autorización. En el flujo del canal son F8 y F9.

1. **F8 Ficha:** `06_publish/web_card.json` redactada, auditada y validada con `tools/validate_card.py` antes de publicar el vídeo.
2. **F9 Web en línea:** con el enlace del vídeo ya público, la ficha y la miniatura se añaden a `site/src/content/videos/`; comprobaciones del runbook, push autorizado y revisión en el dominio. Portada, índice, `/links`, RSS y sitemap se actualizan solos.

### Fase 8 (diferida): artículos desde transcripciones

- Cada episodio como artículo legible, a partir de `script_en.md` y `subtitles_en.srt`, revisado para lectura (no transcripción literal), con las fuentes enlazadas en el texto. Se planifica en detalle cuando se apruebe.

### Fase 9 (diferida): newsletter

- Proveedor con doble opt-in y alojamiento en la UE (por ejemplo Buttondown o MailerLite; se evalúa entonces), aviso de privacidad revisado por una persona con conocimientos legales y formulario sin cookies. Vuelven a aplicar CSRF y anti-spam.

### Fase 10 (opcional): vigilancia y aviso de vídeos desde el VPS

- Objetivo: enterarse a tiempo si la web cae y que ningún vídeo publicado se quede sin ficha.
- Principio: **el sitio sigue entero en Cloudflare Pages**. El VPS solo aloja tareas de trastienda que no sirven contenido al público, no abren puertos y reutilizan servicios ya existentes.
- Dónde: host Estable del proyecto del VPS del creador (proyecto local `Servidor`), no el de laboratorio (compartido con otros proyectos). **Toca otro proyecto**: cada cambio se especifica, aprueba, respalda y audita con las reglas de aquel proyecto. Este repositorio es público: no se escriben aquí IP, nombres de host, IDs de flujo ni tokens.
- Entregables:
  1. **Monitor** en Uptime Kuma: HTTPS de `blackfault.com` (código 200 y texto esperado) y caducidad del certificado, con aviso por el canal de Telegram ya configurado. Dependencia: fase 6.
  2. **Aviso de vídeo nuevo** en n8n: lee el feed RSS público del canal de YouTube cada pocas horas; si aparece un vídeo cuyo ID no tiene ficha publicada (se compara con el RSS de vídeos del sitio, RF-6), avisa por Telegram «falta la ficha de EPxxx». Solo lectura y aviso: **no publica, no hace commit ni dispara despliegues**. Dependencias: fase 5 (RSS del sitio) y el ID del canal, que aporta el creador.
- Criterios: una caída simulada (monitor de prueba contra una ruta inexistente) genera aviso y se retira; un vídeo publicado sin ficha genera un único aviso, sin repetirse en cada ciclo; con todo al día, ningún aviso.
- Pruebas: ejecución manual del flujo de n8n contra el feed real; comprobar que no guarda credenciales nuevas (el feed y el RSS son públicos).
- Riesgos: avisos repetidos → deduplicar por ID de vídeo; cambio de formato del feed de YouTube → el flujo avisa del error en vez de callarlo.
- Reversión: desactivar el monitor y el flujo; no afecta al sitio.
- DoD: [ ] monitor activo y probado · [ ] flujo probado sin y con vídeo pendiente · [ ] anotado en el inventario y el checkpoint del proyecto del VPS.
- Descartado para el VPS (09-12-2026): alojar la web (se pierde la CDN), comentarios propios y cualquier servicio en el host de laboratorio. Boletín propio queda fuera salvo nueva decisión.
- A valorar con datos (no antes de unas semanas tras el go-live): **Umami** sin cookies en el host Estable, detrás del túnel, si Cloudflare Web Analytics muestra tráfico real y hacen falta eventos (clics en fuentes, en «ver en YouTube» y en `/links`). Requiere aprobación aparte, actualizar `/privacy` y la CSP, e incluir su base de datos en los respaldos del VPS.

## 15. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Una ficha afirma más que el vídeo o las fuentes | `web_card.json` solo desde `Cxx` VERIFICADAS o texto publicado; auditoría de Antigravity |
| Fuga de rutas o notas internas | Datos curados (no se parsea `sources.md`), `check_content.py` en `src/` y `dist/` |
| Enlaces de fuentes que mueren | Guardar `archive_url` (Wayback) en cada fuente; lychee periódico |
| Pérdida del dominio | Renovación automática, bloqueo de transferencia, 2FA, correo de recuperación que no dependa del propio dominio |
| Abandono por trabajo extra | Fase 7: la ficha sale del flujo existente |
| Suplantación por correo | SPF/DKIM/DMARC |

## 16. Decisiones pendientes

1. ~~Dominio y registrador~~: `blackfault.com` en Cloudflare Registrar (09-12-2026).
2. Correo: recepción resuelta con Cloudflare Email Routing en `contact@` (09-12-2026); falta el SMTP de salida para «enviar como».
3. ~~Analítica~~: Cloudflare Web Analytics en la fase 6; Umami a valorar con datos (fase 10). Descartados GA4 y Clarity (09-12-2026).
4. ~~Repositorio~~: público, `blackfaultvault-arc/Landing` (09-12-2026).
5. ~~Aprobación de ADR-0001 y ADR-0002~~: aceptados por el creador (09-12-2026).
6. Aprobación de cada fase antes de ejecutarla (el plan se aprobó el 09-12-2026).

## 17. Registro de cambios del plan

| Fecha | Cambio | Motivo | Aprobación |
|---|---|---|---|
| 08-12-2026 | Creación del borrador | Petición del creador tras decidir comprar el dominio | Aprobado por el creador el 09-12-2026 |
| 09-12-2026 | Fase 9 opcional (monitor y aviso de vídeos desde el VPS); decisiones 1, 2 y 4 actualizadas | El creador eligió estos dos usos del VPS tras revisarlo | Elección del creador el 09-12-2026; la fase se aprueba aparte antes de ejecutarla |
| 09-12-2026 | Nueva **fase 1: dirección de diseño** con `web-design-director`; las fases siguientes se renumeran (+1: Día 0 pasa a ser la fase 2, go-live la 6, integración la 7, VPS la 10); la antigua fase de diseño pasa a ser «Implementación del diseño aprobado» | El creador quiere ver cómo quedará la web antes de implementar | Petición del creador, 09-12-2026 |
| 09-12-2026 | Analítica: Cloudflare Web Analytics en el go-live; Umami a valorar; GA4 y Clarity descartados. Estado de la fase 0 y decisiones del §6 actualizados | Recomendación aceptada por el creador | Creador, 09-12-2026 |
