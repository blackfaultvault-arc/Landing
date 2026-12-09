# ADR-0001: sitio estático con Astro en Cloudflare Pages

- Estado: **Aceptado** por el creador (09-12-2026). Propuesto el 08-12-2026.

## Contexto
La web es de solo lectura, en inglés, con contenido que ya existe en archivos por episodio. No hay usuarios ni formularios en la versión 1. Presupuesto: el dominio; hosting gratuito.

## Decisión
Generar un sitio estático con **Astro** (colecciones de contenido con esquema validado, cero JavaScript por defecto) y servirlo en **Cloudflare Pages**, con DNS (y, si el creador lo aprueba, registro del dominio y Email Routing) en Cloudflare. Versiones concretas de Node y Astro se fijan en la fase 2 con la documentación vigente.

## Alternativas
- WordPress o Ghost: más mantenimiento, superficie de ataque y coste de hosting.
- Carrd o Framer: rápido pero de pago para dominio propio y sin generación desde datos.
- Hugo o Eleventy: válidos; Astro gana en validación de esquema y componentes.
- Netlify, GitHub Pages o Vercel: válidos; Cloudflare reúne DNS, correo, cabeceras y analítica sin cookies.

## Consecuencias
Coste cero de hosting y casi nulo mantenimiento. Dependencia de una cuenta de Cloudflare (mitigada: el sitio es estático y se puede mover a otro hosting en minutos).
