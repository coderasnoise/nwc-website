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

- Every push to `main` is deployed by `.github/workflows/deploy.yml` with the Hostinger command-line tool and the repository secret `HOSTINGER_API_TOKEN` (made in hPanel of the clinic's account; it expires, so renew it there and replace the secret). Do not also connect GitHub in that hPanel: PatientSide's Hostinger account uses that connection.
- Build script: `build`, start: `node server.mjs` (`npm start`), entry file: `server.mjs`, app type: `other`/`express` (not `astro`, whose entry is resolved inside `dist/`).
- Environment variables (set in hPanel, never committed): `RESEND_API_KEY`, `CONTACT_FROM`, optional `CONTACT_TO` (defaults to clinic@northwesternclinic.com).
- Blog panel login (`/admin/`, see `docs/cms/blog-yazisi-ekleme.md`): `GITHUB_OAUTH_ID`, `GITHUB_OAUTH_SECRET`, `ADMIN_ORIGIN`.
