# Architecture

## Context

```mermaid
flowchart LR
  Creator[Creator] -->|curated source card| Astro[Astro static build]
  Astro --> Dist[Static files]
  Dist --> Pages[Cloudflare Pages]
  Pages --> Visitor[Visitor]
  Visitor -. click to play .-> YouTube[youtube-nocookie.com]
```

## Data flow

```mermaid
flowchart LR
  Source[Verified episode sources] --> Card[Curated web_card.json]
  Card --> Check[Content validator]
  Check --> Build[Astro build]
  Build --> Output[dist/]
  Output --> Hosting[Cloudflare Pages]
```

Astro source and public assets live in `site/`; content checks and their tests live in `tools/`; architecture documentation lives here. Build output is generated in `site/dist/`.
