# Launch checklist

Nothing here is done by the build. Do not change the domain or deploy until the owner (Batuğ) says go.

- [ ] Set `site.draftMode = false` in `src/config/site.ts` (removes noindex, the draft footer notice and the robots.txt block) and update `tests/launch-guard.test.ts` accordingly.
- [ ] Confirm the WhatsApp number and phone in `src/config/site.ts`; the clinic email is `clinic@northwesternclinic.com` (the old site's footer misspells it).
- [ ] Contact form: on the host (Vercel: Project Settings > Environment Variables; Cloudflare Pages: Settings > Variables) set env vars `RESEND_API_KEY` (secret), `CONTACT_FROM` (a sender on a domain verified in Resend, e.g. `North Western Clinic <website@northwesternclinic.com>`) and optionally `CONTACT_TO`. Send one real test message. Have the clinic confirm the consent and privacy wording. Consider a Cloudflare rate-limiting rule on `/api/contact`.
- [ ] Confirm statistics (9000+ operations, 16 years) and set `stats.unverified` to false.
- [ ] Professional review of privacy, terms, procedure copy, results and medical-advertising wording (Turkey and target countries). Remove the "pending review" notices only after that.
- [ ] Replace placeholders with real portrait, photos and video (see `content-needed.md`).
- [ ] Add real Trustpilot and Google review links (and approved quotes). Set `reviewLinks.aggregate` only if the numbers are accurate and allowed.
- [ ] Run the blog import where the old site is reachable: `node scripts/import-wp-blog.mjs https://northwesternclinic.com src/content/blog/en`; review, update and set `draft: false` per post. Add Turkish versions.
- [ ] Add other doctors and coordinators on the team page, or remove the page from the footer.
- [ ] Host (Cloudflare Pages or similar), build command `npm run build`, output `dist`. `public/_redirects` carries the old-URL redirects (Cloudflare/Netlify format).
- [ ] Point the domain (DNS) only after approval; keep the old WordPress site until redirects are tested.
- [ ] Align Google Business Profile details; submit `sitemap-index.xml` in Search Console.
- [ ] Check analytics and cookie needs before adding any tracking script.
