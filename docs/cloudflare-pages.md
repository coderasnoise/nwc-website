# Moving to Cloudflare Pages

Status: repo is ready. Vercel files (`vercel.json`, `api/contact.ts`) are intentionally kept until the domain has moved, so the live Vercel site keeps its redirects and contact form. Remove them in a follow-up PR after cutover (also drop `vercelJson` from `scripts/build-redirects.mjs` and the Vercel assertions in `tests/`).

## Verified in this repo
- Build command `npm run build`, output directory `dist` (Astro static, `prebuild` regenerates `public/_redirects`, which is copied into `dist/`).
- `functions/api/contact.ts` at the repo root is the Pages Functions path: it serves `POST /api/contact`.
- `public/_redirects` holds all old-URL 301s (124 rules, under the 2,000 static / 100 dynamic limits only if the 7 splat rules stay under 100, which they do).
- Largest built file is well under Cloudflare's 25 MiB per-file limit.

## Cloudflare settings
- Framework preset: Astro. Build command: `npm run build`. Output directory: `dist`. Production branch: `main`.
- Node version: set env var `NODE_VERSION` to `22` (or the version you use locally).
- Variables and Secrets (Production and Preview): `RESEND_API_KEY` (as a Secret), `CONTACT_FROM`, `CONTACT_TO`.
- Do not add `RESEND_API_URL` (test hook only).

## Domain
Add `northwesternclinic.com` and `www.northwesternclinic.com` as custom domains in the Pages project. If the DNS zone is on Cloudflare, it creates the records; otherwise the records Cloudflare shows are the ones to use (CNAME to `<project>.pages.dev`).
