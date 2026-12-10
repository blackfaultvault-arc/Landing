# Changelog

## 2026-12-09 (phase 7)

- The home page and the links page read everything from the video cards: no code changes per video.
- Fixed the home Shorts tab, which showed published files as «in preparation».
- `tools/validate_card.py` checks a video card before its video is public.
- `check_content.py` now checks every `web_card.json` it scans and fails on missing paths.

## 2026-12-09 (phase 6, go-live)

- `/privacy` page, linked from the footer.
- Indexing on `blackfault.com` only: `robots.txt` allows crawling and lists the sitemap; `pages.dev` URLs send `X-Robots-Tag: noindex`.
- Open Graph and Twitter tags on every page, with 1200×630 images.
- CSP allows Cloudflare Web Analytics (script and beacon endpoint only).
- Faster video cards: the thumbnail loads first and the page no longer shifts.
- Fixed the home carousel: its thumbnails were missing from the build.
- `docs/RUNBOOK.md`: deploy, rollback and incidents.

## 2026-12-09 (phase 5)

- Source cards for the whole published catalogue: EP001–EP006 and Short 01–04.
- `/videos/` index, RSS feed and sitemap.
- Real social links; header action points to the latest episode.

## 2026-12-09 (phases 2–4)

- Astro site on Cloudflare Pages: home, `/links`, `/about`, `/method` and 404.
- Strict CSP, no inline styles or scripts; content schema checked at build time.
- First source card (EP006, Heartbleed) and the card template.
