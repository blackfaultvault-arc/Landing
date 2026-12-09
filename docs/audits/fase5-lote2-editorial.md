# Revisión editorial de Antigravity: lote 2 (EP003–EP005 y shorts 01–04)

Informe literal del auditor (gemini-4-neon-medium), sin rutas locales. Clasificación de hallazgos y correcciones aplicadas: ver `docs/PLAN_PROYECTO.md`, fase 5.

=== INFORME DE REVISIÓN EDITORIAL ===
- ESTADO: APROBADO CON OBSERVACIONES

## Resumen por ficha
| Ficha | ID | Veredicto | Defectos confirmados |
|---|---|---|---|
| `ep003` | `EP003` | `APROBADO CON OBSERVACIONES` | 1 Medio, 1 Leve (+1 observación Leve) |
| `ep004` | `EP004` | `APROBADO CON OBSERVACIONES` | 1 Medio (+1 Informativo) |
| `ep005` | `EP005` | `APROBADO CON OBSERVACIONES` | 2 Leves (+1 Informativo) |
| `short01` | `SI-03` | `APROBADO CON OBSERVACIONES` | 1 Leve |
| `short02` | `SI-04` | `APROBADO` | 0 |
| `short03` | `SI-05` | `APROBADO CON OBSERVACIONES` | 1 Leve |
| `short04` | `SI-06` | `APROBADO` | 0 |

## CRITERIOS
1. **Regla 1 (`facts[].text` y `hook` desde `Cxx` VERIFICADA o descripción, sin exagerar):** Cumplida en las 7 fichas. Ninguna afirmación supera lo respaldado en `sources.md` ni en las descripciones publicadas.
2. **Regla 2 (`Cxx` PARCIAL solo con `in_description: true` y atribución):** Cumplida. Único caso presente: `ep004` `facts[4].evidence[1]` (`C27`), marcado `"status": "PARCIAL", "in_description": true`, atribuido a Cloudflare y coincidente con [ep004/description.md](ep004/description.md#L35).
3. **Regla 3 (Hipótesis en `hypotheses`, no como hechos):** Cumplida en `ep003`, `ep004` y `ep005`; `hypotheses: []` en `short01`–`short04`.
4. **Regla 4 (Existencia, estado y correspondencia de `evidence.claim` y `sources[]`):** Cumplida parcialmente. Todos los `Cxx` existen y reflejan el estado final de `sources.md` (normalizando `VERIFICADA (reformulada...)` a `VERIFICADA`), pero hay 3 omisiones menores de trazabilidad en `ep003 facts[6].sources`, `ep005 hook` y `short01 facts[2].sources` / `short03 hook.evidence`.
5. **Regla 5 (URL, títulos, fechas y `primary` en `sources[]`):** Cumplida parcialmente. URLs (incluidas conversiones `http:` → `https:` o archivo `https:` autorizadas en `ep005 S09` y `short04 S01`), títulos y `primary` coinciden; faltan 2 fechas que sí constan en `sources.md` (`ep003 S09` y `ep005 S13`).
6. **Regla 6 (Capítulos, `open_from`, duración y notas):** Cumplida en capítulos, `open_from` y duraciones redondeadas hacia abajo (`ep003` 483,05 s → `8:03`; `ep004` 503,94 s → `8:23`; `ep005` 463,02 s → `7:43`; `short01` 52,83 s → `0:52`; `short02` 51,03 s → `0:51`; `short03` 51,97 s → `0:51`; `short04` 52,13 s → `0:52`). Falta el aviso de no afiliación de Minecraft/Mojang en `ep004`.
7. **Regla 7 (Prohibiciones):** Cumplida en las 7 fichas. Sin rutas locales, `raw_evidence`, notas internas, datos personales, sensacionalismo ni atribuciones de intención no documentadas.
8. **Regla 8 (Inglés claro y fidelidad de matiz):** Cumplida en las 7 fichas.

## HALLAZGOS

### `ep003` — `APROBADO CON OBSERVACIONES`
1. **[Defecto confirmado · Medio] `ep003 facts[6].sources`** ([ep003/web_card.json](ep003/web_card.json#L192-L207))
   - **Evidencia:** El texto afirma `"by July 29 about 99% of Windows sensors were back online"` (`C34`). En [ep003/sources.md](ep003/sources.md#L36) y [ep003/sources.md](ep003/sources.md#L208), `C34` cita `S01, S02, S12` y la cita literal del 29 de julio / ~99 % figura en `S02`. Sin embargo, `facts[6].sources` incluye `["S06", "S05", "S07", "S01", "S12"]`: omite `S02` e incluye `S05` (que en `C32` cubre el despliegue de ingenieros, omitido en el texto de `facts[6]`, mientras la herramienta USB es `S07`).
   - **Impacto:** Incumple parcialmente la Regla 4 al dejar fuera la fuente con la cita textual del dato de recuperación y citar una fuente cuyo dato no aparece en el texto.
   - **Corrección propuesta:** Añadir `"S02"` a `facts[6].sources` y retirar `"S05"` (o mencionar el despliegue de ingenieros de Microsoft si se mantiene `"S05"`).

2. **[Defecto confirmado · Leve] `ep003 sources[8].date` (`S09`)** ([ep003/web_card.json](ep003/web_card.json#L321-L327))
   - **Evidencia:** `web_card.json` pone `"date": null` para `S09`, pero [ep003/sources.md](ep003/sources.md#L113) registra `Fecha: última actualización 2025-10-29`.
   - **Impacto:** Desajuste menor con la Regla 5 (solo se espera `null` cuando `sources.md` no da fecha).
   - **Corrección propuesta:** Actualizar `sources[8].date` a `"2025-10-29"`.

3. **[Observación / Preferencia editorial · Leve] `ep003 credits[1]`** ([ep003/web_card.json](ep003/web_card.json#L387))
   - **Evidencia:** [ep003/sources.md](ep003/sources.md#L237-L238) y [ep003/description.md](ep003/description.md#L65-L66) incluyen los enlaces a las licencias CC BY-SA 4.0 y 2.0 y la indicación de modificación (`Shown framed, with a slow zoom`), ausentes en `credits[1]`.
   - **Impacto:** La ficha web no incrusta las fotos, pero replicar los enlaces de licencia mantiene la atribución homogénea con la descripción.
   - **Corrección propuesta:** Añadir los enlaces `https://creativecommons.org/licenses/by-sa/4.0/` y `https://creativecommons.org/licenses/by-sa/2.0/` en `credits[1]`.

### `ep004` — `APROBADO CON OBSERVACIONES`
1. **[Defecto confirmado · Medio] `ep004 notes` / `credits` (aviso de no afiliación de Minecraft)** ([ep004/web_card.json](ep004/web_card.json#L256-L261))
   - **Evidencia:** [ep004/description.md](ep004/description.md#L62) incluye `NOT AN OFFICIAL MINECRAFT VIDEO. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.`, y [ep004/sources.md](ep004/sources.md#L161) señala que las guías de uso de Mojang (`S13`) piden un aviso destacado de no afiliación. La ficha menciona Minecraft en `summary`, `facts[1]`, `notes[1]` y `sources[7]`, pero omite ese aviso.
   - **Impacto:** Desajuste con la descripción publicada (Regla 6) y con el requisito de atribución/no afiliación registrado en `sources.md`.
   - **Corrección propuesta:** Añadir `"Not an official Minecraft video. Not approved by or associated with Mojang or Microsoft."` a `notes` (o `credits`).

2. **[Informativo] `ep004 notes`** ([ep004/web_card.json](ep004/web_card.json#L196-L207))
   - **Evidencia:** [ep004/description.md](ep004/description.md#L37) aclara que `S01` listaba erróneamente `2.17.0` para `CVE-2021-44832` frente a `2.17.1` en `S03`, `S04` y `S07`. La ficha cita `S01` en `facts[5]` sin reproducir esa aclaración en `notes`.
   - **Impacto:** Sin error factual (`2.17.1` es correcto), pero quien abra `S01` desde `facts[5]` verá `2.17.0` sin aviso previo.
   - **Corrección propuesta:** Opcional: incorporar la aclaración breve en `notes`.

### `ep005` — `APROBADO CON OBSERVACIONES`
1. **[Defecto confirmado · Leve] `ep005 hook.sources` y `hook.evidence`** ([ep005/web_card.json](ep005/web_card.json#L16-L26))
   - **Evidencia:** `hook.text` dice `"downloads of flatmap-stream on September 10, 2018, the day after event-stream added it. On September 7: one."`, pero solo cita `S10` y `C06`. En [ep005/sources.md](ep005/sources.md#L107-L108), `C06` cubre las descargas de `flatmap-stream`, mientras que la incorporación por `event-stream` el 9 de septiembre corresponde a `C05` (`S01, S04, S12`).
   - **Impacto:** Trazabilidad incompleta en `hook` (Regla 4).
   - **Corrección propuesta:** Añadir `{"claim": "C05", "status": "VERIFICADA"}` a `hook.evidence` y `"S01"`, `"S04"`, `"S12"` (o al menos `"S04"`) a `hook.sources`.

2. **[Defecto confirmado · Leve] `ep005 sources[12].date` (`S13`)** ([ep005/web_card.json](ep005/web_card.json#L338-L344))
   - **Evidencia:** `web_card.json` pone `"date": null` para `S13`, pero [ep005/sources.md](ep005/sources.md#L87) indica `Fecha: creado 2018-09-05T05:40:50Z (API de GitHub)`.
   - **Impacto:** Desajuste menor con la Regla 5 (el resto de fuentes de GitHub con marca temporal en `sources.md` sí llevan fecha `YYYY-MM-DD`).
   - **Corrección propuesta:** Actualizar `sources[12].date` a `"2018-09-05"`.

3. **[Informativo] `ep005 sources[0].url` (`S01`)** ([ep005/web_card.json](ep005/web_card.json#L241-L248))
   - **Evidencia:** [ep005/sources.md](ep005/sources.md#L8) y [ep005/description.md](ep005/description.md#L37) listan dos URL para `S01` (registro + API de descargas semanales), mientras `web_card.json` solo admite una URL y conserva la del registro (`https://registry.npmjs.org/event-stream`).
   - **Impacto:** Limitación del esquema de `sources[]`; la cifra de `facts[1]` (2.192.565 descargas) está respaldada por `C02` (`S01`), pero el enlace de la ficha lleva solo al registro.
   - **Corrección propuesta:** No requiere cambio si el esquema es de una sola URL; opcionalmente desdoblar o añadir la URL de la API si el esquema lo permite.

### `short01` (`SI-03`) — `APROBADO CON OBSERVACIONES`
1. **[Defecto confirmado · Leve] `short01 facts[2].sources`** ([short01/web_card.json](short01/web_card.json#L51-L60))
   - **Evidencia:** `facts[2]` cita `C03` solo con `sources: ["S04"]`. En [short01/sources.md](short01/sources.md#L49), `C03` cita `Cálculo; S04; S05` (`S05` aporta el salto potencial al pasado, mientras `S04` aporta `EOVERFLOW` y el comportamiento indefinido).
   - **Impacto:** Omite una de las dos fuentes registradas para `C03` (Regla 4).
   - **Corrección propuesta:** Cambiar `facts[2].sources` a `["S04", "S05"]`.

### `short02` (`SI-04`) — `APROBADO`
- Sin hallazgos. Coincidencia completa en título, duración (`0:51`), `hook`, `facts[0..3]`, `notes`, fuente (`S01`, `1992-02-27`) y créditos.

### `short03` (`SI-05`) — `APROBADO CON OBSERVACIONES`
1. **[Defecto confirmado · Leve] `short03 hook.evidence`** ([short03/web_card.json](short03/web_card.json#L17-L32))
   - **Evidencia:** `hook.text` incluye `"on August 1, 2012"`, dato que proviene de `C01` en [short03/sources.md](short03/sources.md#L18), mientras `hook.evidence` solo lista `C02` y `C03`.
   - **Impacto:** Trazabilidad incompleta de la fecha en `hook.evidence` (Regla 4).
   - **Corrección propuesta:** Añadir `{"claim": "C01", "status": "VERIFICADA"}` a `hook.evidence`.

### `short04` (`SI-06`) — `APROBADO`
- Sin hallazgos. Coincidencia completa en título, duración (`0:52`), `hook`, `facts[0..3]`, fuente archivada `https:` (`S01`, `1995`, conforme a la regla de sustitución `http:` → `https:` del brief) y créditos.

## COMPROBACIONES
- **Comandos ejecutados:** Ninguno (`commands` y `reviewed_commands` vacíos en la solicitud).
- **Archivos inspeccionados (32 archivos en solo lectura mediante `read_file`):**
  - [BRIEF.md](BRIEF.md) y `read-only-writing-audit/SKILL.md`.
  - `ep003/`: [web_card.json](ep003/web_card.json), [sources.md](ep003/sources.md), [description.md](ep003/description.md), [chapters.txt](ep003/chapters.txt), [tech_check.txt](ep003/tech_check.txt).
  - `ep004/`: [web_card.json](ep004/web_card.json), [sources.md](ep004/sources.md), [description.md](ep004/description.md), [chapters.txt](ep004/chapters.txt), [tech_check.txt](ep004/tech_check.txt).
  - `ep005/`: [web_card.json](ep005/web_card.json), [sources.md](ep005/sources.md), [description.md](ep005/description.md), [chapters.txt](ep005/chapters.txt), [tech_check.txt](ep005/tech_check.txt).
  - `short01/` a `short04/`: `web_card.json`, `sources.md`, `publish_texts.md` y `shorts_report.json` de cada carpeta.

## LÍMITES
- No se han abierto las copias primarias (`raw_evidence/`), URLs externas ni YouTube Studio: los campos `youtube_id`, `date` de publicación, `title` de episodios (`ep003`–`ep005`, no presentes en `description.md`) y la existencia de `./thumb.jpg` / `./thumb.png` no se verifican fuera de los archivos enumerados.
- No se ha inspeccionado el render web de las fichas.
===================================
