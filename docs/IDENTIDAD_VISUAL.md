# Identidad visual de BlackFault (y cómo se traslada a la web)

Estado: referencia para el diseño de la web. Fecha: 08-12-2026.

**Fuente de verdad:** `youtube/AGENTS.md` (reglas visuales) y `youtube/docs/ESPEC_estilo_v8.md` (estilo de animación vigente). Este documento resume lo que afecta a la web. Si discrepan, mandan aquellos y este se actualiza.

## 1. Esencia

- **Qué es:** documentales técnicos en inglés sobre cómo se rompen los sistemas: post-mortems de software, ciberseguridad e IA.
- **Promesa:** cada afirmación tiene una fuente primaria que se puede comprobar. Lo que no está probado se dice, y se marca.
- **Lema del banner:** `> Every system leaves a trace.`
- **Línea temática:** `SOFTWARE POST-MORTEMS // AI ARCHITECTURE // CYBER MYSTERIES`
- **Tarjeta final de los shorts:** `FOLLOW BLACKFAULT` / `to see how systems really break`
- **Personalidad:** sobria, forense, nocturna, precisa. Tensión sin sensacionalismo: nunca insinúa intención o culpa que las fuentes no recojan.
- **Quién lo hace:** un estudiante universitario que cuenta temas de informática poco tratados pero interesantes, con fuentes primarias. En el outro de los episodios aparece su gato, **Lucky**. (Texto fijo del canal; se adapta solo si el creador lo cambia.)

## 2. Logo y marca

Archivos de referencia en [`../assets/branding/`](../assets/branding/): `logo.svg`, `blackfault_avatar_800.png`, `blackfault_banner.png`.

- **Símbolo:** cubo isométrico de trazo blanco (`#F0F6FC`) sobre negro, con una «sombra glitch» roja (`#FF2A4B`) desplazada en dos aristas: el fallo (segfault) que asoma del sistema.
- **Logotipo:** `BLACK` en blanco + `FAULT` en rojo, JetBrains Mono Bold, con espaciado amplio entre letras.
- **Variante técnica del avatar:** el cubo con `0xBF_FAULT` en gris debajo.
- **Uso en la web:**
  - Cabecera: cubo + `BLACKFAULT` a la izquierda, como en los vídeos (marca fija arriba a la izquierda).
  - Favicon: el cubo solo (SVG + PNG 32/180/512).
  - Área de respeto: al menos la mitad del ancho del cubo alrededor.
  - No se recolorea, no se rota, no se le añaden efectos de brillo ni degradados, no se pone sobre fondos claros sin la versión oscura.

## 3. Paleta

### 3.1 Colores de marca (con significado)

| Token | Hex | Significado | Uso en la web | Contraste sobre `#090C10` |
|---|---|---|---|---|
| `bg` | `#090C10` | Fondo del canal | Fondo de página | — |
| `text` | `#F0F6FC` | Texto principal | Cuerpo y titulares | 18,0:1 |
| `red` | `#FF2A4B` | Ataque, fallo, anomalía | `FAULT` del logo, etiquetas de fallo, acentos de enlace al pasar | 5,3:1 (AA texto normal) |
| `cyan` | `#00E5FF` | Sistema, defensa, documentado | Enlaces, resaltado de citas, foco del teclado, lema | 12,7:1 |
| `gray` | `#8B949E` | Contexto y lo no confirmado | Metadatos, fechas, hipótesis | 6,4:1 |
| `amber` | `#FFC24B` | **Solo cifras exactas** | La cifra del gancho de cada vídeo («49.7 days», «0.5 s») | 12,2:1 |

Reglas que se mantienen en la web:

- **El ámbar nunca va en objetos, botones ni decoración.** Solo en una cifra exacta y verificada.
- **Rojo = fallo, cian = sistema.** Un botón principal no es rojo (se leería como error): los botones van en cian sobre fondo oscuro o con borde cian.
- **Texto blanco sobre rojo no pasa AA (3,4:1).** Si hay una etiqueta roja rellena, su texto va en `bg` (5,3:1), como el `[SIGSEGV: 0x0000]` del banner, que usa borde y texto rojos sobre fondo oscuro.

### 3.2 Rampa nocturna (estilo v8 «Night Set»)

Para superficies, tarjetas y profundidad, sin salirse de la noche:

| Token | Hex | Uso en la web |
|---|---|---|
| `n1` | `#0D1720` | Fondo de tarjetas |
| `n2` | `#122430` | Tarjeta al pasar, bloques de código |
| `n3` | `#183444` | Bordes, separadores |
| `n4` | `#21485E` | Bordes destacados |
| `n5` | `#2F6784` | Iconos secundarios |
| `n6` | `#4C8CAB` | — (reservado) |
| `n7` | `#8FB3C7` | Línea de fuente `source · …`, línea discontinua de hipótesis (8,8:1) |
| `n8` | `#CFE3EE` | Etiqueta `UNCONFIRMED` |

Además, del banner: cuadrícula sutil `#161B22` (líneas de 1 px cada 80–200 px) y texto hexadecimal decorativo muy tenue.

## 4. Tipografía

| Fuente | Licencia | Uso en el canal | Uso en la web |
|---|---|---|---|
| **JetBrains Mono** (Regular, Bold) | OFL | Marca, rótulos, código, línea de fuente | Logotipo, navegación, metadatos, IDs (`S01`, `C09`), código, etiquetas |
| **Barlow Condensed** (ExtraBold 800) | OFL | Titulares cinéticos, cifras protagonistas, pegatinas | Titulares H1/H2, cifras en ámbar, etiqueta `UNCONFIRMED` |
| Texto de lectura | Barlow 400–600 | 17 px, interlineado 1,6 | **Decidido en la fase 1 (aprobado el 09-12-2026):** Barlow, familia hermana de Barlow Condensed. JetBrains Mono queda para logo, IDs y líneas de fuente. Detalle en `design-system/blackfault/DESIGN.md` |

- Fuentes **autoalojadas** en WOFF2 (sin Google Fonts: evita peticiones a terceros y cookies).
- Mayúsculas con espaciado amplio (`letter-spacing: .12–.2em`) para rótulos, como `SOFTWARE POST-MORTEMS` del banner.
- Titular del canal en vídeo: Barlow Condensed 800 a 84 px sobre 1080p. En la web, H1 de 48–72 px según el ancho.

## 5. Lenguaje visual que pasa a la web

| Elemento del canal | Traducción a la web |
|---|---|
| Fondo negro con cuadrícula fina y volcado hexadecimal tenue (banner) | Fondo de portada con cuadrícula CSS y una línea `0x…` decorativa con `aria-hidden` |
| Ventana de terminal con tres puntos y prompt `root@blackfault:~/post-mortems# ./inspect_core.sh` | Bloque de portada con el prompt y el lema `> Every system leaves a trace.` |
| Líneas de acento roja y cian cortas sobre una horizontal gris | Separadores de sección |
| **Luz = documentado** | Hechos con borde cian sólido |
| **Hipótesis: sin luz, línea discontinua gris de 5 px, pegatina `UNCONFIRMED`** | Bloque de hipótesis con borde discontinuo `n7`, sin relleno, y etiqueta `UNCONFIRMED` en Barlow Condensed |
| Línea de fuente `source · AWS Security Blog` (JetBrains Mono, `#8FB3C7`) | Bajo cada afirmación o captura citada en la web |
| Cifra exacta enorme en ámbar con su unidad | Cifra del gancho de cada ficha, en ámbar, con la unidad en blanco |
| Resaltado cian al 50 % con subrayado en capturas | Resaltado de citas literales de las fuentes |
| Miniaturas: dato enorme, evidencia o pregunta | Tarjetas de vídeo con la miniatura real |

Lo que **no** pasa a la web:

- Animaciones largas ni paralaje pesado. Como mucho, un cursor parpadeante en el prompt y transiciones de 150–250 ms, desactivadas con `prefers-reduced-motion`.
- Imágenes generadas por IA, fotos de archivo genéricas, caras o logotipos de terceros.
- Modo claro: **decidido en la fase 1 (09-12-2026): solo modo oscuro** en la versión 1; todos los pares cumplen AA sin él.

## 6. Voz y tono de los textos de la web

- Inglés, frases cortas (el canal limita a 18 palabras por frase en el guion), contracciones naturales.
- Datos exactos, sin redondear al alza ni superlativos sin fuente («the worst ever», «millions of servers»).
- Hipótesis siempre separadas y marcadas; nunca una negación absoluta que la fuente no sostiene («no backdoor»).
- Lista negra del canal, también en la web: *delve, tapestry, testament, buckle up, dive in, game-changer, realm, moreover, furthermore, in conclusion, digital landscape, symphony, beacon, ever-evolving, unleash*.
- Sin emojis decorativos.

## 7. Accesibilidad mínima

- Contrastes de la tabla 3.1: todo par texto/fondo usado debe estar en ≥ 4,5:1 (texto normal) o ≥ 3:1 (texto grande ≥ 24 px o 19 px negrita).
- El color nunca es la única señal: `UNCONFIRMED` va escrito, no solo en gris.
- Foco visible en cian de 2 px con separación.
