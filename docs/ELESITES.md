# Élesítés a veradent.hu címen

Vera 2026-12-27-én jóváhagyta az oldalt. A napot a felhasználó mondja meg; a domainhez csak az aznapi igenje után nyúlunk.

## Előtte

- [ ] Próbafoglalás az uj.veradent.hu-n, és Vera megerősíti, hogy a Gmailjébe megjött (spam mappa is).
- [ ] Adatkezelési szabályzat (2019-es PDF): a tárhely most a Cloudflare, ezt a rendelő szabályzatában át kell vezetni.
- [ ] Törölni: `public/logo-terv.png`. A profilkép a `docs/logo/profil-turkiz.png` fájlban marad.
- [ ] Nyitva tartás és ünnepnapok ellenőrzése (`src/lib/hours.ts`).

## Átállás (néhány perc)

1. `wrangler.jsonc`: `veradent.hu` bekerül egyedi domainként.
2. Build `SITE_URL=https://veradent.hu` értékkel. Ettől kereshető lesz: a `noindex` eltűnik, a sitemap a végleges címeket kapja.
3. A régi `A veradent.hu` rekord törlése, a Worker domainjének felvétele, közzététel.
4. Átirányítási szabály: `www.veradent.hu` és `uj.veradent.hu` → `veradent.hu`, az útvonal megtartásával (a `www` rekord proxyzott lesz).
5. MX, SPF, DKIM, DMARC és a Google-ellenőrző TXT rekord változatlan.

## Utána

- [ ] Régi címek (`/elerhetoseg`, `/album/munkaim`, `/galeria/galeria-munkaim`, PDF-ek) átirányítanak, minden oldal 200.
- [ ] Próbafoglalás az éles címen.
- [ ] Sitemap beküldése a Google Search Console-ban; a Google-cégprofilban a webcím ellenőrzése.
- [ ] Külön igennel: a foglalási e-mailek feladója `weboldal@veradent.hu` (Email Service a veradent.hu-ra, csak új `cf-bounce` rekordok).
- [ ] A régi tárhelyet egy hónapig nem mondjuk le.

## Visszaállás

A Worker domainjének törlése, majd: `A veradent.hu 178.238.210.168` és `CNAME www veradent.hu`, mindkettő proxy nélkül (2026-12-27-i állapot).
