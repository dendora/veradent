# Vera Dent, veradent.hu

Dental practice site, Hungarian only. Astro 7 (static) + Tailwind 4 tokens + Three.js, served by a Cloudflare Worker.

- `npm run dev`, `npm test`, `npm run check`, `npm run build`, `npm run preview` (the real Worker, mail is only logged).
- Facts live in one place each: prices `src/data/prices.ts`, treatments `src/data/treatments.ts`, contact `src/data/clinic.ts`, hours and holidays `src/lib/hours.ts`. Never type a price or an hour into a page.
- Five options for the practice to choose from (`src/data/looks.ts`): Család `/` leads with the family (`src/data/family.ts`, read from the brass plate on `bejarat.jpg`), Fogak `/fogak` with the 3D teeth, Rendelő `/rendelo` with the surgery, Beszélgetés `/beszelgetes` answers the visitor's own sentence (`home/Talk.astro`), Nyár utca `/nyar-utca` draws the entrance in today's light and season (`home/Street.astro`, tree from `src/lib/tree.ts`). Only Család mentions the family. Colours and lettering of an option are in `src/styles/looks/`, scoped under `[data-look]`; Család is the base in `global.css`. Canonical of all five is `/`.
- Colour world of every option: bright turquoise (`#35c4c6`, the chairs) with dark text on it, each in its own shade, and the apricot `#f0d3b8` as the warm partner (the teeth lie on it in every option). No dark green surfaces or buttons: the user finds them ugly.
- Booking and contact are one page, `/bejelentkezes` (`/elerhetoseg` redirects to its `#elerhetoseg`). The phone number is written once per page: in the header on desktop, large on the booking page; phones get the „Hívás” button. Don't repeat it next to buttons.
- Tone of all five: between young and old; modern, calm, warm; no nostalgia props, no toys. Never state years or kinship the practice has not confirmed.
- Before launch: move the winner to `/`, delete the other four, `public/look.js` and `LookSwitch.astro` (it keeps the viewed option in sessionStorage, preview only).
- Teeth: `src/lib/tooth-shape.ts` generates them (no model files), `mouth.ts` is the 3D ring, `answer.ts` turns a picked tooth into prices. The number of roots drawn must match the root canal price; a test guards it.
- A picked tooth stays in the URL hash (`#fog-36`), never in the query: it is health data and must not reach logs. The Worker never logs form content.
- No cookies, analytics or third-party requests. Adding one needs a consent banner and a new `/cookie` text.
- Medical copy: no "fájdalommentes" or result promises. Before/after photos need the patient's consent.
- Preview another moment (hours, light, season): `/nyar-utca?most=2027-01-13T10:00:00%2B01:00`.
- Search engines: any build whose `SITE_URL` is not `https://veradent.hu` is `noindex`.
- Booking is a request: valid only after the practice confirms by phone. The planned calendar and back office follow the same rule: `docs/FOGLALAS.md`.
- Deploy: `SITE_URL=https://uj.veradent.hu npx astro build`, then `cf-token exec workers,routes -- npx wrangler deploy`. Same Cloudflare account as dendora.hu. The user gave a standing yes for commits, pushes and uj.veradent.hu; veradent.hu itself (launch, domain, mail records) needs a yes each time.
- Open questions for the practice: `docs/KERDESEK.md`.
