# Runbook: deploy, rollback and incidents

Operational guide for the BlackFault site. It contains no secrets or account IDs; actions on Cloudflare and GitHub are done by the creator or with their explicit authorization.

## How the site is built and served

- Source: `blackfaultvault-arc/Landing`, branch `main`.
- Host: Cloudflare Pages, project `blackfault`, connected to GitHub. Root `site`, command `npm run build`, output `dist`.
- Every push to `main` builds and deploys to production. Other branches get preview URLs `https://<hash>.blackfault.pages.dev`.
- Production domains: `https://blackfault.com` (canonical) and `https://blackfault.pages.dev`. The `pages.dev` URLs send `X-Robots-Tag: noindex` (see `site/public/_headers`), so only the domain is indexed.
- CI (GitHub Actions, `.github/workflows/ci.yml`) runs on every push or pull request to `main`: Gitleaks, `astro check`, format, build, content check (source and `dist/`), fixtures, Playwright, Lighthouse, Python tests and `npm audit`. Pages deploys independently of CI, so **do not push to `main` without a green local check**.

## Publish a change

1. Run locally, in `site/`: `npm run check`, `npm run format:check`, `npm run build`, `npm run test:fixtures`, `npx playwright test`. In the root: `python tools/check_content.py` (covers the source and the build).
2. Commit and push to `main` (authorized per phase).
3. Check that CI is green: `gh run list -L 1`.
4. Check the deployment: Cloudflare dashboard → Workers & Pages → `blackfault` → Deployments, status «Success». Open the changed page on `https://blackfault.com`.

## Add a video card

See `README.md` («Adding a video»). The card goes live with the next deploy; to hide one, set `"published": false` and push.

## Roll back

Fastest (seconds, no code change):

1. Cloudflare dashboard → Workers & Pages → `blackfault` → Deployments.
2. On the last good production deployment: «⋯» → «Rollback to this deployment».
3. Check the site. Then fix the code and push; the next push becomes production again.

Through Git (when the bad change must also leave `main`): `git revert <sha>` and push. Pages deploys the revert.

## Disconnect the domain (emergency)

If the domain serves something wrong and rollback isn't enough: Workers & Pages → `blackfault` → Custom domains → `blackfault.com` → Remove. The site stays at `blackfault.pages.dev`. Reconnecting recreates the DNS record and the certificate (minutes).

## Checks after go-live and after big changes

- Headers: `curl -sI https://blackfault.com/` shows `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy`. Target: grade A or better on securityheaders.com.
- `curl -sI https://blackfault.pages.dev/` shows `X-Robots-Tag: noindex`; the domain doesn't.
- `https://blackfault.com/robots.txt` allows crawling and points to the sitemap; `/sitemap.xml` and `/rss.xml` return 200.
- Browser console on the home page and one card: no CSP violations (the analytics beacon must load).
- Lighthouse on production: 90 or more in every category.

## Incidents

| Symptom | First action |
|---|---|
| Site down or 5xx | Check Cloudflare status and the last deployment; roll back if it started with a deploy. |
| Wrong fact on a card | Fix the `web_card.json` against `sources.md` and push; if urgent, set `published: false`. |
| Something private published (local path, note, personal data) | Roll back at once, then remove it from the repository and its history; review `check_content.py`. |
| Certificate error | Custom domains → check status; usually renews alone. Don't change DNS without authorization. |
| Domain or account compromise | Lock the account (password, 2FA), check DNS records, registrar lock and DNSSEC; roll back. |

## Contacts and accounts

The creator owns the domain (Cloudflare Registrar), the Cloudflare account, the GitHub organization and the mailbox behind `contact@blackfault.com`. 2FA on all of them.
