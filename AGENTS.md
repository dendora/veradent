# Vera Dent, veradent.hu

Dental practice site, Hungarian only. Astro 7 (static) + Tailwind 4 tokens + Three.js, served by a Cloudflare Worker.

- `npm run dev`, `npm test`, `npm run check`, `npm run build`, `npm run preview` (the real Worker, mail is only logged).
- Facts live in one place each: prices `src/data/prices.ts`, treatments `src/data/treatments.ts`, contact `src/data/clinic.ts`, hours and holidays `src/lib/hours.ts`. Never type a price or an hour into a page.
- The idea is the family: generations of doctors on the brass plate by the door (`src/data/family.ts`, read from `bejarat.jpg`). Quiet and confident, little motion. Never state years or kinship the practice has not confirmed; gaps stay `[VALÓS ADAT]`.
- Three looks for the practice to choose from (`src/data/looks.ts`), rules scoped under `[data-look]` in `src/styles/looks/`, sections shared (`src/components/home/`), canonical of all three is `/`:
  - Réztábla `/`: `Plate.astro` + `src/lib/plate.ts` (raw WebGL 2; engraves the page's own HTML text, CSS plate as fallback).
  - Családi album `/album`: `Book.astro`, pages turn with the scroll.
  - Kartoték `/kartotek`: `Chart.astro` + `src/lib/engrave.ts` (the teeth as SVG engravings, drawn at build time).
- Teeth: `src/lib/tooth-shape.ts` generates them (no model files), `mouth.ts` is the 3D ring, `answer.ts` turns a picked tooth into prices for both the ring and the chart. The number of roots drawn must match the root canal price; a test guards it.
- Before launch: move the winner to `/`, delete the other two, `public/look.js` and `LookSwitch.astro` (it keeps the viewed look in sessionStorage, preview only).
- A picked tooth stays in the URL hash (`#fog-36`), never in the query: it is health data and must not reach logs. The Worker never logs form content.
- No cookies, analytics or third-party requests. Adding one needs a consent banner and a new `/cookie` text.
- Medical copy: no "fájdalommentes" or result promises. Before/after photos need the patient's consent.
- Hours preview: `/?most=2027-01-13T10:00:00+01:00`.
- Search engines: any build whose `SITE_URL` is not `https://veradent.hu` is `noindex`.
- Booking is a request: valid only after the practice confirms by phone. The planned calendar and back office follow the same rule: `docs/FOGLALAS.md`.
- Deploy: `SITE_URL=https://uj.veradent.hu npx astro build`, then `cf-token exec workers,routes -- npx wrangler deploy`. Same Cloudflare account as dendora.hu. Needs the user's yes each time until launch.
- Open questions for the practice: `docs/KERDESEK.md`.
