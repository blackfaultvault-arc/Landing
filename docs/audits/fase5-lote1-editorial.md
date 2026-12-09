# Revisión editorial de Antigravity: lote 1 (EP001, EP002, EP006), primera revisión

Informe literal del auditor (gemini-4-neon-medium), sin rutas locales. Clasificación de hallazgos y correcciones aplicadas: ver `docs/PLAN_PROYECTO.md`, fase 5.

# INFORME DE REVISIÓN EDITORIAL

ESTADO: RECHAZADO

## Alcance, artefactos inspeccionados y comprobaciones ejecutadas

- **Brief**: [BRIEF.md](BRIEF.md) (8 reglas obligatorias para fichas web en inglés del lote 1: EP001, EP002 y EP006).
- **Archivos leídos completos (`read_file`)**:
  - EP001: [web_card.json](ep001/web_card.json), [sources.md](ep001/sources.md), [description.md](ep001/description.md), [chapters.txt](ep001/chapters.txt).
  - EP002: [web_card.json](ep002/web_card.json), [sources.md](ep002/sources.md), [description.md](ep002/description.md), [chapters.txt](ep002/chapters.txt).
  - EP006: [web_card.json](ep006/web_card.json), [sources.md](ep006/sources.md), [description.md](ep006/description.md), [chapters.txt](ep006/chapters.txt).
- **Comandos ejecutados**: ninguno (`commands: []` en la solicitud).
- **Verificación visual**: no aplicable (no hay renders ni capturas en el conjunto autorizado; no se infiere calidad visual).

## Resumen por ficha

| Episodio | Veredicto | Defectos confirmados | Vacíos de evidencia | Sugerencias / observaciones |
|---|---|---|---|---|
| EP001 | **RECHAZADO** | 1 (Alto) | 1 (Informativo) | 2 (Leve) |
| EP002 | **APROBADO CON OBSERVACIONES** | 0 | 1 (Informativo) | 3 (Leve/Informativo) |
| EP006 | **RECHAZADO** | 1 (Alto) | 1 (Informativo) | 2 (Leve/Informativo) |

---

## EP001 — Veredicto: RECHAZADO

### Defectos confirmados

1. **[Alto] Cita de `evidence.claim` y fuente erróneas para la hipótesis sobre systemd (Regla 4)**
   - **Ubicación**: `ep001 hypotheses[1].sources` y `ep001 hypotheses[1].evidence[0]` ([web_card.json](ep001/web_card.json#L105-L109)).
   - **Evidencia**: El texto plantea *"Was 5.6.1 rushed because of a systemd change? Russ Cox's timeline suggests it. It is a plausible theory, not a confirmed fact."* y cita `"sources": ["S12", "S01"]` y `{ "claim": "C29", "status": "VERIFICADA" }`. Sin embargo, en [sources.md](ep001/sources.md#L155), `C29` dice: *"El código inyectado causaba errores de valgrind y fallos en algunas configuraciones; en 5.6.1 se intentó sortearlos."* (fuente `S01`). La hipótesis del cambio en systemd no es `C29` ni procede de `S01`: está registrada como `H3` en [sources.md](ep001/sources.md#L169) (`[UNCONFIRMED HYPOTHESIS]`, sugerida en `S12`) y en [description.md](ep001/description.md#L23).
   - **Impacto**: Rompe la trazabilidad de citas exigida por la Regla 4: vincula una hipótesis no confirmada a una afirmación `VERIFICADA` (`C29`) que trata de un hecho técnico distinto y a una fuente (`S01`) que no sostiene esa teoría.
   - **Corrección propuesta**: Retirar `"S01"` de `hypotheses[1].sources` (dejar `["S12"]`) y sustituir `C29` en `hypotheses[1].evidence` por la referencia a la hipótesis `H3` (o el formato que use el esquema para hipótesis sin `Cxx`, p. ej. `{ "claim": "H3", "status": "UNCONFIRMED" }` / lista vacía si el esquema solo admite `Cxx`), sin atribuirle estado `VERIFICADA` mediante `C29`.

### Vacíos de evidencia

2. **[Informativo] `duration` no contrastable en los archivos proporcionados (Regla 6)**
   - **Ubicación**: `ep001 duration` (`"8:17"`, [web_card.json](ep001/web_card.json#L13)).
   - **Evidencia**: Ni [description.md](ep001/description.md) ni [chapters.txt](ep001/chapters.txt) indican la duración total del vídeo (el último capítulo comienza en `7:47`).
   - **Impacto**: No se puede confirmar documentalmente que `"8:17"` coincida con el vídeo publicado solo con este lote de archivos.
   - **Corrección propuesta**: Confirmar la duración exacta en el vídeo publicado en YouTube antes del despliegue.

### Observaciones y sugerencias editoriales

3. **[Leve] Matiz omitido sobre Fedora 40 beta (Regla 8)**
   - **Ubicación**: `ep001 facts[6].text` ([web_card.json](ep001/web_card.json#L88)).
   - **Evidencia**: El texto afirma *"In Fedora, they reached Rawhide and the Fedora 40 beta."* Tanto `S05` ([sources.md](ep001/sources.md#L44)) como `C22` ([sources.md](ep001/sources.md#L148)) precisan que, según Red Hat, en Fedora 40 beta el exploit no parecía activarse (*"does not appear to be affected by the actual malware exploit"*).
   - **Impacto**: Aunque el enunciado es literalmente cierto respecto a la presencia de paquetes, omitir la precisión de Red Hat puede sobreestimar la explotabilidad en Fedora 40 beta.
   - **Corrección propuesta**: Añadir una cláusula breve: *"..., though Red Hat said Fedora 40 beta did not appear to be affected by the exploit."*

4. **[Leve] Omisión en `notes` de dos aclaraciones presentes en la descripción y enlace de licencia CC BY 4.0 en `credits`**
   - **Ubicación**: `ep001 notes` ([web_card.json](ep001/web_card.json#L111-L116)) y `ep001 credits[0]` ([web_card.json](ep001/web_card.json#L264)).
   - **Evidencia**: [description.md](ep001/description.md#L25-L26) aclara también las frases *"Just one person"* y *"Burnout"* del tramo `7:17`, y [description.md](ep001/description.md#L55) incluye la URL `http://creativecommons.org/licenses/by/4.0/` exigida por CC BY 4.0 en [sources.md](ep001/sources.md#L183).
   - **Impacto**: Menor consistencia con la descripción y atribución CC BY 4.0 sin enlace directo a la licencia.
   - **Corrección propuesta**: Añadir el enlace `https://creativecommons.org/licenses/by/4.0/` en `credits[0]` y valorar si incluir las dos aclaraciones breves del tramo `7:17` en `notes`.

---

## EP002 — Veredicto: APROBADO CON OBSERVACIONES

No se han detectado defectos confirmados contra las reglas obligatorias 1–8 en `facts`, `hypotheses`, `chapters`, `open_from`, `sources` (las 32 entradas coinciden en URL, título, fecha y `primary` con [sources.md](ep002/sources.md) y [description.md](ep002/description.md)) ni en prohibiciones.

### Vacíos de evidencia

1. **[Informativo] `duration` no contrastable en los archivos proporcionados (Regla 6)**
   - **Ubicación**: `ep002 duration` (`"11:38"`, [web_card.json](ep002/web_card.json#L13)).
   - **Evidencia**: Ni [description.md](ep002/description.md) ni [chapters.txt](ep002/chapters.txt) indican la duración total (el último capítulo comienza en `11:07`).
   - **Impacto**: Impide verificar `duration` exclusivamente con el paquete documental entregado.
   - **Corrección propuesta**: Confirmar `"11:38"` frente al vídeo publicado en YouTube.

### Observaciones y sugerencias editoriales

2. **[Leve] Precisión del rol en créditos oficiales (`finders` vs. `reporters`/`finder`)**
   - **Ubicación**: `ep002 facts[5].text` ([web_card.json](ep002/web_card.json#L150)).
   - **Evidencia**: El texto dice *"The official credits name Ryan (Calif), Wiz and OpenAI as finders."* En [sources.md](ep002/sources.md#L14) (`S01`), Ryan y Wiz figuran como `reporter` y OpenAI como `finder`; en [sources.md](ep002/sources.md#L21) (`S02`), los tres figuran como `reporter` (`C05` los agrupa como *"descubridores/informantes"*).
   - **Impacto**: Matiz terminológico menor respecto a las etiquetas exactas de CVE.org.
   - **Corrección propuesta**: Cambiar *"as finders"* por *"as finders and reporters"* (o *"as reporters/finders"*).

3. **[Leve] Nota de separación sobre `10:55` ausente en `notes` y enlace CC BY 4.0 ausente en `credits`**
   - **Ubicación**: `ep002 notes` ([web_card.json](ep002/web_card.json#L226-L232)) y `ep002 credits[0]` ([web_card.json](ep002/web_card.json#L492)).
   - **Evidencia**: [description.md](ep002/description.md#L28) incluye *"My personal take (10:55) is an interpretation, not a documented finding."* (a diferencia de EP001, aquí no se trasladó a `notes`), y [description.md](ep002/description.md#L75) incluye la URL `https://creativecommons.org/licenses/by/4.0/` requerida para Kevin MacLeod en [sources.md](ep002/sources.md#L293-L295).
   - **Impacto**: Ligera asimetría con la descripción y falta del enlace directo a la licencia CC BY 4.0.
   - **Corrección propuesta**: Añadir la nota de `10:55` en `notes` y la URL `https://creativecommons.org/licenses/by/4.0/` en `credits[0]`.

4. **[Informativo] Alcance de `C29` en `hypotheses[0]`**
   - **Ubicación**: `ep002 hypotheses[0].evidence[0]` ([web_card.json](ep002/web_card.json#L188-L199)).
   - **Evidencia**: `C29` ([sources.md](ep002/sources.md#L240)) registra el intento del 17 de octubre en `S14`; la frase *"remains unclear how the actor acquired exploit information"* figura en la cita de `S14` ([sources.md](ep002/sources.md#L97)) y en la sección de hipótesis ([sources.md](ep002/sources.md#L264)), no en el enunciado de `C29`.
   - **Impacto**: Ningún error factual (`S14` sí respalda exactamente el texto), pero la vinculación con `C29` es solo parcial respecto a la pregunta sobre el origen de la fuga.
   - **Corrección propuesta**: Mantener `S14` y `S16`; opcionalmente documentar el origen desconocido como referencia directa a `S14` / hipótesis si el esquema lo permite.

---

## EP006 — Veredicto: RECHAZADO

### Defectos confirmados

1. **[Alto] URL y título de `S12` no coinciden con `sources.md` ni con `description.md` (Regla 5)**
   - **Ubicación**: `ep006 sources[12].title` y `ep006 sources[12].url` (`id: "S12"`, [web_card.json](ep006/web_card.json#L206-L212)).
   - **Evidencia**: La ficha web declara `"title": "Of Money, Responsibility, and Pride (archived)"` y `"url": "https://web.archive.org/web/20140415221341/http://veridicalsystems.com/blog/of-money-responsibility-and-pride/"`. Sin embargo, tanto [sources.md](ep006/sources.md#L82-L83) como [description.md](ep006/description.md#L49) registran la URL original `http://veridicalsystems.com/blog/of-money-responsibility-and-pride/` sin sufijo `(archived)` ni snapshot específico de Wayback Machine (`20140415221341`).
   - **Impacto**: Incumple directamente la Regla 5 (*"Las URL, los títulos y las fechas de `sources[]` deben coincidir con `sources.md` y la descripción"*) e introduce una URL de archivo externa no verificada ni trazada en `sources.md`.
   - **Corrección propuesta**: Si se mantiene coherencia con el material publicado, usar `http://veridicalsystems.com/blog/of-money-responsibility-and-pride/` y el título `"Of Money, Responsibility, and Pride"`. Si la URL original está caída y se desea usar la copia de Wayback Machine, primero debe verificarse y registrarse ese snapshot en `sources.md` y actualizar `description.md` para mantener la concordancia.

### Vacíos de evidencia

2. **[Informativo] `duration` no contrastable en los archivos proporcionados (Regla 6)**
   - **Ubicación**: `ep006 duration` (`"7:24"`, [web_card.json](ep006/web_card.json#L13)).
   - **Evidencia**: Ni [description.md](ep006/description.md) ni [chapters.txt](ep006/chapters.txt) indican la duración total (el último capítulo comienza en `6:53`).
   - **Impacto**: Impide verificar `duration` con los artefactos disponibles.
   - **Corrección propuesta**: Confirmar `"7:24"` frente al vídeo publicado en YouTube.

### Observaciones y sugerencias editoriales

3. **[Leve] Enlace de licencia CC BY 4.0 ausente en `credits`**
   - **Ubicación**: `ep006 credits[0]` ([web_card.json](ep006/web_card.json#L247)).
   - **Evidencia**: [description.md](ep006/description.md#L58) y [sources.md](ep006/sources.md#L167-L169) incluyen `https://creativecommons.org/licenses/by/4.0/` en la atribución de Kevin MacLeod; `web_card.json` omite la URL.
   - **Impacto**: Atribución CC BY 4.0 menos completa que la descripción publicada.
   - **Corrección propuesta**: Incluir `https://creativecommons.org/licenses/by/4.0/` en `credits[0]`.

4. **[Informativo] Fuente `S16` marcada `primary: true` pese a combinar primaria y secundaria en `sources.md`**
   - **Ubicación**: `ep006 sources[16].primary` (`id: "S16"`, [web_card.json](ep006/web_card.json#L238-L244)).
   - **Evidencia**: En [sources.md](ep006/sources.md#L109), `S16` agrupa Bloomberg (secundaria) + ODNI (primaria). Como la URL incluida en `web_card.json` y [description.md](ep006/description.md#L53) es exclusivamente la declaración oficial archivada de la ODNI, `primary: true` es coherente con esa URL concreta, aunque en `hypotheses[0]` el mismo ID `S16` respalda la referencia a ambos extremos de la disputa (Bloomberg y ODNI).
   - **Impacto**: Ningún error de hecho; la nota queda como aclaración de trazabilidad.
   - **Corrección propuesta**: Mantener `primary: true` mientras la URL siga siendo la declaración oficial de la ODNI (no requiere cambio salvo que se decida separar Bloomberg en otra entrada).
