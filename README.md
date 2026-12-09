# BlackFault

Static website for the BlackFault YouTube channel and its source cards.

## Structure

- `site/`: Astro source and static build.
- `tools/`: content validation and its unit tests.
- `docs/architecture/`: context and data flow diagrams.

## Requirements and commands

Use Node.js 26.

```sh
cd site && npm install
npm run dev
npm run build
npm run check
```

Run `python tools/check_content.py` to check source content and any existing build. Enable the local commit hook with `git config core.hooksPath .githooks`.

## Cloudflare Pages

Set the project root to `site`, the build command to `npm run build`, and the output directory to `dist`. Define `ASTRO_TELEMETRY_DISABLED=1` and `NODE_VERSION=26` in the Cloudflare Pages environment variables.
