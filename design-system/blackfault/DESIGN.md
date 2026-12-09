# BlackFault — DESIGN.md

> Fuente de verdad del diseño de la web. Une la referencia de marca, la dirección de arte de taste-skill y las reglas de ui-ux-pro-max. Estado: **aprobado por el creador el 09-12-2026** (ronda 3). Prototipo: `prototype/` (inicio, EP006 y `/links`).

## Fuentes

- **Referencia:** `refs/blackfault-brand.DESIGN.md`, extraída de `docs/IDENTIDAD_VISUAL.md`, cuya fuente de verdad es el proyecto del canal. Fija paleta, tipografía y logo (`--keep palette,type`).
- **taste-skill:** dirección `dense-tiles` («The well-kept board»), semilla `728501733`. Fotos sorteadas («Coast») descartadas: se usan las miniaturas propias del canal.
- **ui-ux-pro-max:** consultas de patrón, UX y accesibilidad para una web de contenido o documental. No se guardó `MASTER.md` (consulta sin `--persist`); lo que se tomó está en «Patrón de página».

### Ancla de propósito

| Campo | Valor |
|---|---|
| Oferta | Documentales técnicos sobre cómo fallan los sistemas, con la fuente primaria de cada afirmación |
| Tipo | Web de canal y fichas de fuentes, no una tienda ni un medio de noticias |
| Usuario | Espectador técnico que quiere comprobar una cifra o ver el siguiente vídeo |
| Acción principal | Ver el vídeo en YouTube; la segunda es abrir la ficha del episodio |
| En 5 segundos | «Es un canal de YouTube sobre fallos de software, y aquí están las fuentes» |
| Categoría vecina | Blog de noticias de ciberseguridad o agregador de CVE |

### Idea y cosa viva

- **Idea:** en esta web, **la fuente primaria de cada cifra** se convierte en **el tablero de baldosas**. Cada baldosa es una afirmación, una cifra o una imagen del vídeo, y ninguna queda sin su traza.
- **Cosa viva:** «Every number has a trace». En la lista de vídeos, la cifra ámbar de cada episodio es un botón que despliega la línea de su fuente primaria con enlace. Sin JavaScript, las líneas quedan visibles.

## Principios

1. Oscuro, denso y ordenado: un tablero de baldosas rectas con huecos de 8 px, sin radios ni sombras.
2. El color tiene un rol fijo: cian = sistema y acción; rojo = fallo; ámbar = cifra exacta con fuente.
3. Lo verificado lleva línea cian sólida; lo no confirmado, borde discontinuo y la etiqueta `UNCONFIRMED`.
4. Las imágenes son las miniaturas reales de los vídeos. Nada generado por IA, de stock ni capturas de terceros.
5. Frases cortas, en inglés, sin palabras de la lista negra del canal.

## Color

Solo modo oscuro (decisión de la fase 1: la marca es oscura y el modo claro no aporta en la versión 1).

| Token | Valor | Rol | Origen |
|---|---|---|---|
| `--color-bg` | `#090C10` | Fondo de página | ref:blackfault |
| `--color-tile` | `#0D1720` | Baldosa base | ref:blackfault (rampa night) |
| `--color-tile-2` | `#122430` | Baldosa alterna | ref:blackfault (rampa night) |
| `--color-tile-3` | `#183444` | Baldosa realzada | ref:blackfault (rampa night) |
| `--color-fg` | `#F0F6FC` | Texto principal | ref:blackfault |
| `--color-muted` | `#8B949E` | Texto secundario | ref:blackfault |
| `--color-source` | `#8FB3C7` | Líneas de fuente | ajustado |
| `--color-unconfirmed` | `#CFE3EE` | Texto de hipótesis | ajustado |
| `--color-primary` | `#00E5FF` | Acción, foco, sistema | ref:blackfault |
| `--color-on-primary` | `#090C10` | Texto sobre cian | ajustado |
| `--color-fault` | `#FF2A4B` | «FAULT» del logo y bloques del pie | ref:blackfault |
| `--color-on-fault` | `#090C10` | Texto sobre rojo | ajustado |
| `--color-figure` | `#FFC24B` | Cifras exactas con fuente | ref:blackfault |
| `--color-ring` | `#00E5FF` | Anillo de foco | uupm |
| `--n4` / `--n5` / `--n6` | `#21485E` / `#2F6784` / `#4C8CAB` | Luz de las baldosas, aristas y halos | ref:canal v8 |

Contraste verificado con `check_contrast.py` (9-12-2026), todos AA:

```
text/bg            18.00   text/tile          16.62   text/tile2        14.61
text/tile3         11.96   muted/bg            6.37   muted/tile         5.88
source/tile         8.13   source/tile2        7.15   unconfirmed/tile  13.68
on-primary/primary 12.74   figure/tile        11.26   figure/bg         12.20
fault/tile          4.90   fault/bg            5.30   on-fault/fault     5.30
ring/bg            12.74   ring/tile2         10.34
```

## Tipografía

| Token | Familia | Uso |
|---|---|---|
| `--font-display` | Barlow Condensed 800 | Titulares y cifras |
| `--font-text` | Barlow 400–600 | Texto de lectura (ronda 2: sustituye a `system-ui`; es la familia hermana de Barlow Condensed) |
| `--font-brand` | JetBrains Mono | Logotipo, IDs (EP006, S01), líneas de fuente, terminal |

- Escala: `--step-xl` (héroe), `--step-l` (sección), `--step-m`, `--step-s` = 17 px (base), `--step-xs` = 14 px (fuentes e IDs).
- Texto base ≥ 16 px; ancho de lectura limitado a unos 65 caracteres.
- Titulares de sección, nav y botones en Barlow Condensed 700–800 en mayúsculas, como los titulares del canal. Cifras con `tabular-nums`.
- En el prototipo las fuentes vienen de Google Fonts. El sitio real las aloja en WOFF2 recortado a latín (fase 2); descargar los archivos necesita autorización.

## Espaciado, radios y sombras

- `--gap` 8 px entre baldosas, `--margin` 12 px al borde, `--pad` 24 px dentro de cada baldosa, `--section` `clamp(96px, 12vw, 180px)` entre secciones.
- `--radius` 0 en todo. Sin sombras.

## Layout y responsive

- Rejilla de 12 columnas a sangre (márgenes de 12 px). Cortes en 1024 px y 720 px.
- En móvil la composición cambia, no solo se apila: el mosaico pasa a 3×4 con las baldosas de datos debajo, y la nav se reduce a logo y acción.

## Componentes

| Componente | Anatomía y estados |
|---|---|
| Barra superior | Baldosa del cubo, nav de 4 enlaces, acción cian. `aria-current` en la sección activa |
| Héroe 2×2 | Nombre BLACK**FAULT** con la frase, dos miniaturas, baldosa oscura con enlace a la ficha y baldosa cian con el lema |
| Mosaico | La miniatura del último vídeo partida en 6×4; cinco piezas se sustituyen por baldosas de datos con su fuente |
| Lista de vídeos | Pestañas accesibles (Episodes / Shorts, flechas del teclado). Cada banda: miniatura, ID, título, tema y cifra-botón `.trace` (`aria-expanded`, `aria-controls`) |
| Hecho (`.fact`) | Borde izquierdo cian sólido + línea de fuente |
| Hipótesis (`.hyp`) | Borde discontinuo + etiqueta `UNCONFIRMED` + fuente |
| Reproductor | Miniatura con botón; el vídeo solo se carga tras el clic (sin cookies de YouTube antes) |
| Fuentes | Lista S01–S16 con ID mono, título enlazado y URL corta; `:target` resalta la fuente citada |
| Pie | Logotipo en bloques (BLACK en baldosa, FAULT en rojo), enlaces y contacto |
| `/links` | Bloque de identidad, YouTube en cian, último vídeo con cifra, ficha, redes y correo |

Hover: la baldosa enlazada cambia de fondo. Foco: anillo cian de 2 px con 3 px de separación. Objetivos táctiles ≥ 44 px.

## Patrón de página (ui-ux-pro-max)

- **Inicio:** héroe → último vídeo (mosaico) → todos los vídeos con su cifra trazada → método (Traced, Checked, Separated) → quién lo hace → pie.
- **Ficha de episodio:** título y metadatos → cifra → reproductor y capítulos → afirmaciones con citas → «Read with care» → fuentes → pie con enlace de corrección.
- **`/links`:** una columna de enlaces grandes, YouTube primero.
- Acción principal única por pantalla (cian). La confianza viene de las fuentes enlazadas; no hay testimonios, logos ni cifras de audiencia.

## Movimiento

### Ronda 3

- **Portada:** el nombre, la miniatura del episodio y una baldosa «Every number has a trace» que recorre los seis episodios. Muestra cada 6 s la cifra ámbar, qué mide y su fuente primaria con enlace, y la miniatura cambia con una cortinilla. Tiene botones por episodio y Pause; se detiene al pasar el puntero o el foco por encima. Así la idea se ve en el primer pantallazo.
- **Ficha:** franja de cifras de la página (capítulos, fuentes, afirmaciones comprobadas, pregunta abierta) que cuentan al entrar. Las afirmaciones se iluminan una a una con su línea cian y sus citas; la hipótesis se apaga y cae la etiqueta. Una línea recorre los capítulos y las fuentes entran fila a fila.
- **`/links`:** el nombre se escribe y falla una vez, los enlaces entran desde la izquierda y el cubo flota.
- **Titulares:** una línea cian se dibuja debajo; la primera línea, en tono suave, se desliza con el scroll.
- **Movimiento reducido:** si el sistema lo pide, se quitan desplazamientos, paralaje, zoom y sacudidas, pero se mantienen fundidos, escritura, conteos, escaneos y cambios de luz. Antes se apagaba casi todo.

### Ronda 2

Ronda 2: el lenguaje de luz del estilo v8 del canal pasado a la web. Lo documentado está iluminado (degradado de `n5` desde arriba y arista de 1 px), la hipótesis se queda a oscuras (sin relleno, borde discontinuo de 3 px `n7`) y la cifra cambia una vez y se queda.

| Pieza | Movimiento |
|---|---|
| Héroe | Las baldosas se abren una a una, el nombre se escribe letra a letra y FAULT «falla» una sola vez (cortes y fantasma cian). Las imágenes tienen deriva lenta y paralaje con el puntero |
| Titulares | Entran palabra a palabra (0,16 s, 35 ms de desfase), como los titulares del canal |
| Cifras ámbar | Cuentan desde cero una vez al entrar en pantalla |
| Mosaico | Las piezas de la miniatura llegan dispersas y encajan; luego entran los datos |
| Traza | La fila se abre, la fuente se escanea y el enlace se subraya en cian |
| Método | Las baldosas crecen desde el suelo; el hecho se ilumina; la hipótesis se apaga y la etiqueta UNCONFIRMED cae y parpadea tres veces |
| Terminal | Escribe sus líneas una a una; el prompt emite un halo |
| Ficha | Al pulsar una cita, su fuente se ilumina y las demás se atenúan al 38 % |
| Páginas | View Transitions: la imagen de Heartbleed viaja entre inicio, ficha y `/links` |
| Barra superior | Fija, con progreso de lectura en cian |


- Movimiento firma (ronda 1): «Shutter image». Las miniaturas se abren con `clip-path` al entrar.
- Entradas escalonadas de 75 ms por sección (`.rise`), con revelado forzado a los 2,5 s.
- Una imagen con deriva lenta (`.drift`) en el héroe y un cursor que parpadea en la terminal.
- Solo `transform`, `opacity` y `clip-path`. Con `prefers-reduced-motion` todo aparece sin animar.

## Accesibilidad

Contraste AA en todos los pares; foco visible; enlace «Skip to content»; pestañas con roles ARIA y flechas; cifras-botón con `aria-expanded`; miniaturas decorativas con `alt=""` y las informativas con texto; un solo `h1` por página; idioma `en`.

## Desviaciones

| Regla | Regla de taste | Valor final | Motivo |
|---|---|---|---|
| Monoespaciada fuera de código | Prohibida | Logotipo, IDs y líneas de fuente en JetBrains Mono | Es la tipografía de marca del canal |
| Palabra en color dentro del logo | Evitar | «FAULT» en rojo | Es el logo del canal |
| Bordes discontinuos | Evitar | Borde discontinuo en hipótesis | Regla del canal para marcar lo no confirmado |
| Borde de acento lateral | Evitar | Línea cian en hechos verificados | Distingue verificado de hipótesis de un vistazo |
| Fotografía sorteada | Fotos «Coast» | Miniaturas propias | Regla del canal: sin stock ni IA |

## Do / Don't

- **Do:** cada cifra ámbar lleva su fuente. Cada afirmación de una ficha cita su `Sxx`.
- **Do:** las hipótesis siempre con `UNCONFIRMED` y separadas de los hechos.
- **Don't:** rojo en botones o acciones. El rojo es solo el fallo.
- **Don't:** rutas locales, notas internas, `raw_evidence` ni datos personales en ninguna página.
- **Don't:** cargar YouTube, analítica ni fuentes externas antes de que el usuario lo pida.

## Contenido de muestra que hay que sustituir

- URL del canal, IDs de vídeo de YouTube y cuentas de redes (marcados `data-sample`).
- Estado de publicación de los shorts SI-03 a SI-08.
- Títulos: se usó la opción recomendada de cada `title.md`; hay que confirmar el título publicado.
- EP002: el par de CVE del tema está en la descripción publicada (comprobado el 9-12-2026); se revisa con sus `Cxx` en la ficha.
