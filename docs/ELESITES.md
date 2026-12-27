# Élesítés a veradent.hu címen

Megtörtént: 2026-12-27, 20:49. A `veradent.hu` a Cloudflare Workerre mutat, a `www` és az `uj` átirányít rá. Az MX, SPF, DKIM, DMARC és a Google-ellenőrző rekord nem változott.

## Hátravan

- [ ] A rendelő 2019-es adatkezelési szabályzatába beírni, hogy a tárhely a Cloudflare.
- [ ] Próbafoglalás az éles címen, és Vera megnézi, hogy a beérkezők közé jött-e (a 12-25-it a Gmail átvette).
- [ ] Sitemap beküldése a Google Search Console-ban, a Google-cégprofil webcímének ellenőrzése.
- [ ] Külön igennel: a foglalási e-mailek feladója `weboldal@veradent.hu` (most `noreply@dendora.hu`).
- [ ] A régi tárhely pár nap után lemondható (Vera szól Lacinak).

## Visszaállás, amíg a régi tárhely él

A Worker `veradent.hu` domainjének törlése és a két átirányítási szabály kikapcsolása, majd: `A veradent.hu 178.238.210.168` és `CNAME www veradent.hu`, mindkettő proxy nélkül.
