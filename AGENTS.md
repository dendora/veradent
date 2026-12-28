# Vera Dent, veradent.hu

Dental practice site, Hungarian only. Astro 7 (static) + Tailwind 4 tokens + Three.js, served by a Cloudflare Worker.

- `npm run dev`, `npm test`, `npm run check`, `npm run build`, `npm run preview` (the real Worker, mail is only logged).
- Facts live in one place each: prices `src/data/prices.ts`, treatments `src/data/treatments.ts`, contact `src/data/clinic.ts`, hours and holidays `src/lib/hours.ts`. Never type a price or an hour into a page.
- The homepage is the practice's own order (2026-12-27): Vera with the slogan, the teeth, treatments, fear, opening hours, first visit, the door. The five options it was picked from are at the git tag `ot-valtozat`; their addresses redirect to `/`.
- The family is not mentioned anywhere, at the practice's request: no mother, no "orvoscsalád", no brass plate. The one exception is their own hero sentence: „a kétszékes családi rendelőnkben”. `bejarat.jpg` is the older, nicer entrance photo, cropped so the plate is not in it; a new one comes in spring.
- Colours: bright turquoise (`#35c4c6`, the chairs) with dark text on it, and the apricot `#f0d3b8` as the warm partner (the teeth lie on it). No dark green surfaces or buttons: the user finds them ugly.
- Booking and contact are one page, `/bejelentkezes` (`/elerhetoseg` redirects to its `#elerhetoseg`). The landline is written once per page, with the mobile next to it, smaller, in brackets (the practice asked for it): in the header on desktop, large on the booking page; phones get the „Hívás” button and both numbers in the menu. The short address (`clinic.short`) is under the number in the header, on phones under the name in the hero (the practice asked for it). Don't repeat it next to buttons.
- The site speaks as „mi”, but Viki is „az asszisztensem” (Vera's wording). The fear texts are favourites of the practice: keep them.
- Tone: between young and old; modern, calm, warm; no nostalgia props, no toys. Never state years or kinship the practice has not confirmed.
- Logo: turquoise and gold, the practice's own choice (2026-12-27), redrawn from their AI picture without the shine: `docs/logo/`. The header and icons use only the tooth (`Tooth.astro`); the round one with the name is for social profiles: `public/logo.png`.
- Teeth: `src/lib/tooth-shape.ts` generates them (no model files), `mouth.ts` is the 3D ring, `answer.ts` turns a picked tooth into prices. The number of roots drawn must match the root canal price; a test guards it.
- A picked tooth stays in the URL hash (`#fog-36`), never in the query: it is health data and must not reach logs. The Worker never logs form content.
- No cookies, analytics or third-party requests. Adding one needs a consent banner and a new `/cookie` text.
- Photos: from the practice's own shoot (2026-12-27), placed by `scripts/grade-photos.mjs`. Vera had nine of them retouched with ChatGPT and asked for those (2026-12-28): use them as sent, cropped only, and never retouch before/after or X-ray case photos. Originals are outside this public repo in `../veradent-fotok/`. Number 36 (a child's framed photo and a dated X-ray in the background) is never published.
- Medical copy: no "fájdalommentes" or result promises. Before/after photos need the patient's consent.
- Preview another moment (opening hours): `/?most=2027-01-13T10:00:00%2B01:00`.
- Search engines: any build whose `SITE_URL` is not `https://veradent.hu` is `noindex`.
- Booking is a request: valid only after the practice confirms by phone. The planned calendar and back office follow the same rule: `docs/FOGLALAS.md`.
- Live on https://veradent.hu since 2026-12-27. A push to `master` builds, tests and deploys it (Cloudflare Workers Builds): this changes the real site. Work on another branch and show changes on the local preview first; `www` and `uj.veradent.hu` redirect to the live site (rules in the Cloudflare zone). The user gave a standing yes for commits and pushes to other branches; a push to `master`, domain and mail records need a yes each time. By hand, if Builds is down: `npx astro build`, then `cf-token exec workers,routes -- npx wrangler deploy`.
- What is left after the launch, and how to go back: `docs/ELESITES.md`.
- Open questions for the practice: `docs/KERDESEK.md`.
