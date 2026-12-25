# North Western Clinic website

Astro static site (English only). See `CLAUDE.md`, `docs/specs/` and `docs/plans/`.

```
npm install
npm run dev     # local dev
npm test        # unit and build-output tests
npm run build   # static output in dist/
```

## Hostinger (Node.js) hosting

`server.mjs` serves `dist/`, the legacy 301 redirects (from `dist/_redirects`) and `POST /api/contact`.
`npm run build` also compiles the contact handler to `server/contact.mjs` (git-ignored).

- Every push to `main` is deployed by Hostinger's own GitHub auto-deployment (connected in hPanel, settings stored there). There is no GitHub Actions deploy. If the site's API routes return 503, check that the build settings in hPanel still say entry file `server.mjs`.
- Build script: `build`, start: `node server.mjs` (`npm start`), entry file: `server.mjs`, app type: `other`/`express` (not `astro`, whose entry is resolved inside `dist/`).
- Environment variables (set in hPanel, never committed): `RESEND_API_KEY`, `CONTACT_FROM`, optional `CONTACT_TO` (defaults to clinic@northwesternclinic.com).
- Blog panel login (`/admin/`, see `docs/cms/blog-yazisi-ekleme.md`): `GITHUB_OAUTH_ID`, `GITHUB_OAUTH_SECRET`, `ADMIN_ORIGIN`.
