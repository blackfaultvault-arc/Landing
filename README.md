# Web de BlackFault

Sitio del canal de YouTube **BlackFault**: documentales técnicos con fuentes primarias verificables. *Every system leaves a trace.*

Todavía no hay código: el proyecto está en planificación.

| Documento | Para qué |
|---|---|
| [docs/PLAN_PROYECTO.md](docs/PLAN_PROYECTO.md) | Plan por fases (borrador pendiente de aprobación) |
| [docs/IDENTIDAD_VISUAL.md](docs/IDENTIDAD_VISUAL.md) | Logo, paleta, tipografía, lenguaje visual y tono |
| [docs/ESTILO_EDICION_Y_CONTENIDO.md](docs/ESTILO_EDICION_Y_CONTENIDO.md) | Método del canal: investigación, guion, sonido, animación v8, publicación |
| [docs/ESTADO_TRABAJO.md](docs/ESTADO_TRABAJO.md) | Dónde está el proyecto |
| [docs/adr/](docs/adr/) | Decisiones técnicas |
| [assets/branding/](assets/branding/) | Logo, avatar y banner (copias de referencia) |

## Añadir un vídeo (cuando exista el sitio)

1. El creador confirma que el vídeo está publicado y da su ID de YouTube.
2. Claude prepara `web_card.json` con `tools/export_card.py` y lo cura contra `sources.md`.
3. `python tools/check_content.py` en verde.
4. Build y vista previa.
5. Despliegue con la aprobación del creador.
