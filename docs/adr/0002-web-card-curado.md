# ADR-0002: datos de cada ficha en un `web_card.json` curado

- Estado: **Aceptado** por el creador (09-12-2026). Propuesto el 08-12-2026.

## Contexto
Cada vídeo tiene un `sources.md`, pero su formato varía entre episodios y contiene rutas locales, notas internas y tablas de licencias (medido el 08-12-2026: entre 1 y 19 referencias a rutas por archivo). Publicarlo procesado automáticamente arriesga fugas y afirmaciones no verificadas.

## Decisión
Cada vídeo publicado tiene un `web_card.json` (esquema en el §9 del plan) que Claude cura a partir de `sources.md`, `description.md`, `title.md` y `chapters.txt`. El build solo lee esos archivos, validados por esquema y por `check_content.py`. Desde la fase 7, el archivo se crea en el flujo de publicación de cada vídeo (`06_publish/web_card.json`).

## Alternativas
- Parsear `sources.md` en el build: frágil y con riesgo de fuga.
- Normalizar todos los `sources.md` históricos: mucho trabajo sobre documentos ya auditados.

## Consecuencias
Un paso manual corto por vídeo, revisable y auditable. La web nunca depende del formato interno del canal.
