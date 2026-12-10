# BlackFault

Static website for the BlackFault YouTube channel and its source cards.

## Structure

- `site/`: Astro source and static build.
- `tools/`: content validation and its unit tests.
- `docs/architecture/`: context and data flow diagrams.
- `site/dist/videos/`: published video index and source cards; `/rss.xml` and `/sitemap.xml` are generated during the build.

## Requirements and commands

Use Node.js 26.

```sh
cd site && npm install
npm run dev
npm run build
npm run check
```

Set `YOUTUBE_CHANNEL_URL` from `.env.example` to override the channel link. Instagram and TikTok links use the confirmed channel accounts in the site configuration.

Pages on `blackfault.com` are indexable. The `*.pages.dev` preview and deployment URLs send `X-Robots-Tag: noindex`; `robots.txt` advertises the canonical sitemap.

Run `python tools/check_content.py` to check source content and any existing build, or `python tools/check_content.py --dist site/dist` to scan compiled HTML and XML for local paths and private evidence markers. Enable the local commit hook with `git config core.hooksPath .githooks`.

## Adding a video

1. Run `python tools/export_card.py <episode-folder> -o site/src/content/videos/<slug>/web_card.json` to create a draft from the episode's `06_publish/title.md`, `description.md`, and `chapters.txt`.
2. Curate `facts`, `hypotheses`, `notes`, and `hook` against `sources.md`. Every claim needs its `Cxx` evidence; accepted evidence is `VERIFICADA`, or `PARCIAL` when the claim appears in the published description.
3. Copy the episode thumbnail to the card folder as `thumb.jpg`.
   Before the video is public, keep the draft in the episode folder and check it with `python -X utf8 tools/validate_card.py <web_card.json> --thumb <image>`. It applies the same rules as the site, builds the page in a temporary folder and leaves nothing behind.
4. Run `python tools/check_content.py`, `python tools/check_links.py`, `npm run build`, and `npm run test:fixtures` from the appropriate project directories.
5. Set `published: true` when the card is ready to appear on the site.

## Cloudflare Pages

Set the project root to `site`, the build command to `npm run build`, and the output directory to `dist`. Define `ASTRO_TELEMETRY_DISABLED=1` and `NODE_VERSION=26` in the Cloudflare Pages environment variables.
