# Estilo de edición y de contenido de BlackFault

Estado: resumen de referencia para la web. Fecha: 08-12-2026.

**Fuente de verdad:** el proyecto del canal, `youtube/` (proyecto local del canal) (`AGENTS.md`, `docs/FLUJO_DE_TRABAJO.md`, `docs/ESPEC_estilo_v8.md`, skills `bf-*`). Este documento explica el método para que la web lo cuente bien (página `/method`) y para que las fichas respeten las mismas reglas. No sustituye a esos documentos.

## 1. Formatos

| Formato | Duración | Estructura |
|---|---|---|
| **Episodio** (EP001…) | 7–9 min, 16:9, 1080p a 60 fps | 4 actos: la anomalía (0:00–0:50), el mecanismo oculto, la cacería forense, y el impacto, el parche y lo que sigue abierto. Outro de 30 s con Lucky |
| **Short del episodio** | 45–55 s, vertical | Tramo de la voz original: gancho de anomalía, escala del peligro, giro forense, pregunta abierta |
| **Short independiente** (SI-xx) | 45–55 s, vertical, 30 fps | Historia autoconclusiva del catálogo `docs/SHORTS_INDEPENDIENTES.md`: «Let me tell you something:» + discrepancia con cifra, catástrofe, fallo explicado con una metáfora cotidiana, cierre |

Cadencia de shorts por episodio (decisión del 29-10-2026): uno del vídeo y dos independientes.

## 2. Investigación (lo que hace posible las fichas)

- Toda afirmación técnica, fecha, cifra, nombre o cita tiene una entrada en `01_research/sources.md` con URL o identificador estable (CVE, DOI, arXiv, commit).
- Jerarquía: fuentes primarias (commits, informes oficiales, CVE, listas de correo, papers) > análisis de laboratorios reconocidos > prensa técnica.
- Cada fuente es `Sxx`; cada afirmación es `Cxx` y la verifica un segundo agente (Codex) contra la fuente: VERIFICADA, PARCIAL, NO VERIFICADA o CONTRADICHA. **Solo las VERIFICADAS llegan al guion, y por tanto a la web.**
- Lo no confirmado se marca `[UNCONFIRMED HYPOTHESIS]` y, en el guion, va tras una frase de separación explícita («Up to here, it's documented. Now, a hypothesis.»).
- Prohibido inventar fechas, cifras, nombres, citas o identificadores.
- Cada recurso de terceros (clip, imagen, música, efecto) registra URL, licencia y atribución.

## 3. Guion

- Inglés hablado: contracciones obligatorias, **18 palabras por frase como máximo**, ritmo alterno de frases medias y cortas.
- **Primera frase = ancla sensorial:** una discrepancia medible, física o absurda con su cifra exacta (por ejemplo, 0.299 s frente a 0.807 s en el caso xz). Nunca historia antigua, una definición, un nombre desconocido ni el nombre del CVE.
- Escalada en el acto 1: detalle → anomalía → peligro → pregunta. Analogías de 2–3 frases como máximo. Factor humano solo con hechos documentados. Tensión sin insinuar intención ni autoría.
- Lista negra de 15 palabras (ver `IDENTIDAD_VISUAL.md` §6).
- Auditoría independiente (Antigravity) antes de grabar: lista negra, longitud de frase y trazabilidad.

## 4. Voz y sonido

- Voz del creador o de ElevenLabs leyendo su guion (se declara en YouTube Studio si corresponde; no se repite en las descripciones).
- Sonoridad: **−14 LUFS** integrados, pico ≤ −1 dBTP.
- Música solo con licencia escrita que permita YouTube sin NC/ND: YouTube Audio Library, Pixabay, Kevin MacLeod (CC BY 4.0, con atribución) o Freesound CC0. Pista distinta por tramo o por short.
- Efectos de una biblioteca CC0 propia: golpe grave en el dato del gancho, *whoosh* en cambios de acto, *blip* en cifras, como mucho uno cada 15–20 s.

## 5. Imagen: estilo de animación v8 «Night Set» (vigente desde EP006)

Solo cuatro tipos de material: capturas de fuentes primarias, terminal y código real, diagramas animados generados por código, y archivo o B-roll real con licencia. **Sin imágenes ni vídeo generados por IA** (salvo cuando el tema es la propia IA, rotulado como evidencia).

Reglas de la v8:

1. **Plató por acto**, de noche, con tres planos de profundidad; nunca un fondo liso ni un fundido a negro.
2. **El tamaño del plano significa algo:** general (situar), medio (acción), detalle (mecanismo), inserto (lo pequeño que importa) y prueba (captura a sangre). Un cambio cada 2,5–5 s; ningún plano de más de 8 s.
3. **Cámara:** seguir, abrir, acercar y barrer, cada movimiento ligado a un verbo de la frase.
4. **Luz = documentado.** Las hipótesis van sin luz, en línea discontinua gris y con la pegatina `UNCONFIRMED`; la frase de separación coincide con el apagón.
5. **Dato:** cifras protagonistas en ámbar, grandes y con su unidad; los matices («up to», «about») en pantalla. Solo lo incierto parpadea.
6. **Prueba:** captura real a sangre; la cámara se acerca a la frase citada; resaltado cian.
7. **HUD fijo:** titular cinético (Barlow Condensed 800, 84 px) con los grupos literales del guion, línea de fuente `source · nombre legible` (JetBrains Mono, 24 px) y marca arriba a la izquierda.
8. **Dibujo editorial:** formas planas en capas, sin contorno; personas sin cara, con ropa por rol (verde azulado investigador o defensor, gris neutro, rojo solo atacante o desconocido).

Además, una **puerta de paridad** automática: ninguna escena puede tener menos animación que el resto; sin ella en verde no se exporta.

Historia del estilo: v3 (EP001) → v4/v4.1 «The Trace» (EP002) → v5 «Case File» (EP003) → v6 «Kinetic Blueprint» (EP004) → v7 «Glow Sketch» (EP005) → v8 «Night Set» (EP006 en adelante).

## 6. Montaje y publicación

- El ensamblaje se genera por código (`timeline.fcpxml`) y el creador pule en DaVinci Resolve.
- Paquete de publicación por episodio: 3 títulos con su respaldo (`Cxx`), descripción con resumen, presentación del creador, capítulos, sección **«Facts, hypotheses and opinion»**, fuentes `[Sxx]` con URL y créditos; 3 miniaturas por código (dato, evidencia, pregunta); subtítulos en inglés y español.
- Auditoría final independiente antes de publicar. Publicar lo hace siempre el creador.

## 7. Qué toma la web de todo esto

| En el canal | En la ficha web |
|---|---|
| `title.md` (título elegido) | Título |
| `description.md`: resumen y «Facts, hypotheses and opinion» | Resumen y bloque de hechos/hipótesis |
| `chapters.txt` | Capítulos con enlace al minuto |
| `sources.md`: `Sxx` citadas en el vídeo | Lista de fuentes con editor, fecha, URL y copia archivada |
| `[UNCONFIRMED HYPOTHESIS]` | Bloque `UNCONFIRMED` con borde discontinuo |
| Créditos de música CC BY | Créditos |
| Miniatura elegida | Imagen de la tarjeta y de Open Graph |

Nunca pasan a la web: rutas locales, `raw_evidence/`, notas internas, informes de auditoría, tablas de licencias internas, `Cxx` no VERIFICADAS ni capturas de terceros alojadas en el sitio (se enlaza la fuente).
