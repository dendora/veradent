import type { Tooth } from "../lib/teeth";

/** The practice's price list, valid from 1 September 2026. Amounts in forints. */
export const VALID_FROM = "2026. szeptember 1.";
export type Price = {
  id: string;
  name: string;
  /** One price, or [from, to]. Missing: quoted individually. */
  ft?: number | [number, number];
  /** Charged on top of another treatment. */
  extra?: true;
  note?: string;
  medicare?: true;
};
export type PriceGroup = { id: string; title: string; items: Price[] };

export const PRICES: PriceGroup[] = [
  {
    id: "vizsgalat", title: "Vizsgálat",
    items: [{ id: "ellenorzes", name: "Fogászati ellenőrzés és kezelési terv", ft: 10000, note: "Rendszeres ellenőrzésnél, egy éven belül díjtalan" }],
  },
  {
    id: "tomes", title: "Tömés és betét",
    items: [
      { id: "tomes", name: "Esztétikus tömés, fedőtömés", ft: [18000, 30000] },
      { id: "alabeleles", name: "Gyógyszeres alábélelés", ft: [3000, 5000], extra: true },
      { id: "everx", name: "EverX üvegszálas csonkfelépítés, megerősítés", ft: 5000, extra: true },
      { id: "betet-kompozit", name: "Kompozit betét (inlay, onlay)", ft: 75000, medicare: true },
      { id: "betet-keramia", name: "Préskerámia betét (inlay, onlay)", ft: 90000, medicare: true },
      { id: "csonkfelepites", name: "Esztétikus csonkfelépítés", ft: [20000, 25000], extra: true },
      { id: "amalgam", name: "Amalgámtömés", ft: [15000, 20000] },
      { id: "barazdazaras", name: "Barázdazárás", ft: 17000 },
      { id: "ideiglenes-tomes", name: "Ideiglenes tömés", ft: [5000, 10000], extra: true },
    ],
  },
  {
    id: "gyokerkezeles", title: "Gyökérkezelés",
    items: [
      { id: "gyoker-1", name: "Gépi gyökértömés, 1 gyökerű fog", ft: 30000, note: "A fedőtömés ára nincs benne" },
      { id: "gyoker-2", name: "Gépi gyökértömés, 2 gyökerű fog", ft: 40000, note: "A fedőtömés ára nincs benne" },
      { id: "gyoker-3", name: "Gépi gyökértömés, 3 gyökerű fog", ft: 50000, note: "A fedőtömés ára nincs benne" },
      { id: "gyoker-4", name: "Gépi gyökértömés, 4 gyökerű fog", ft: 60000, note: "A fedőtömés ára nincs benne" },
      { id: "ideiglenes-1", name: "Ideiglenes gyökértömés, 1 gyökerű fog", ft: 15000, extra: true, note: "Alkalmanként" },
      { id: "ideiglenes-2", name: "Ideiglenes gyökértömés, 2 gyökerű fog", ft: 17000, extra: true, note: "Alkalmanként" },
      { id: "ideiglenes-3", name: "Ideiglenes gyökértömés, 3 gyökerű fog", ft: 20000, extra: true, note: "Alkalmanként" },
      { id: "ideiglenes-4", name: "Ideiglenes gyökértömés, 4 gyökerű fog", ft: 23000, extra: true, note: "Alkalmanként" },
    ],
  },
  {
    id: "szajsebeszet", title: "Szájsebészet",
    items: [
      { id: "eltavolitas", name: "Fogeltávolítás", ft: [20000, 30000] },
      { id: "feltaras", name: "Fogeltávolítás feltárással", ft: 40000 },
      { id: "kauter", name: "Íny kauterezése", ft: 5000, extra: true },
    ],
  },
  {
    id: "esztetika", title: "Dentálhigiénia és fogfehérítés",
    items: [
      { id: "fogko", name: "Fogkő-eltávolítás", ft: [20000, 30000] },
      { id: "fogko-erzestelenites", name: "Érzéstelenítés fogkő-eltávolításhoz", ft: 5000, extra: true },
      { id: "harapasemelo", name: "Éjszakai harapásemelő sín", ft: 40000, note: "Alsó, felső", medicare: true },
      { id: "feherito-sin", name: "Fogfehérítő sín, alsó és felső", ft: 80000, medicare: true },
      { id: "feherito-4", name: "4-es fehérítőkészlet", ft: 25000, note: "4 × 1,2 ml fecskendő" },
      { id: "feherito-8", name: "8-as fehérítőkészlet", ft: 57000, note: "8 × 1,2 ml fecskendő, síntartó doboz, fogfehérítő fogkrém" },
      { id: "belso-feherites", name: "Gyökérkezelt fog fehérítése", ft: [20000, 30000], note: "A fedőtömés ára nincs benne" },
      { id: "fogekszer", name: "Fogékszer", ft: 20000 },
    ],
  },
  {
    id: "fogpotlas", title: "Korona, híd, fogsor",
    items: [
      { id: "korona-femkeramia", name: "Fémkerámia korona, hídtag", ft: 55000 },
      { id: "korona-cirkon", name: "Cirkon korona, hídtag", ft: 103000 },
      { id: "ideiglenes-rendeloi", name: "Ideiglenes korona, hídtag (rendelői)", ft: 8000, note: "Darabonként" },
      { id: "ideiglenes-technikus", name: "Ideiglenes korona, hídtag (technikus készíti)", ft: 15000 },
      { id: "atvagas", name: "Korona átvágása", ft: 8000, note: "Darabonként" },
      { id: "csap-ontott", name: "Öntött csapcsonk", ft: 23000 },
      { id: "csap-uvegszal", name: "Üvegszálas csapcsonk", ft: 20000, note: "2 db: 30 000 Ft. A csonkfelépítés külön 20 000–25 000 Ft" },
      { id: "fogsor-reszleges", name: "Részleges kivehető fogsor" },
      { id: "fogsor-femlemez", name: "Fémlemezes fogsor" },
      { id: "fogsor-teljes", name: "Teljes kivehető fogsor, alsó vagy felső", ft: 150000, note: "A harapás regisztrálása külön" },
      { id: "regisztralas", name: "Harapás regisztrálása", ft: 60000 },
      { id: "fogsorjavitas", name: "Fogsorjavítás", ft: 20000 },
    ],
  },
];

const all = PRICES.flatMap((g) => g.items);
export const price = (id: string): Price => {
  const found = all.find((p) => p.id === id);
  if (!found) throw new Error(`No such price: ${id}`);
  return found;
};

/** Hungarian spelling: 5000, but 15 000. */
const num = (n: number) => (n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0"));
export const amount = (p: Pick<Price, "ft" | "extra">): string =>
  p.ft === undefined ? "Egyedi ajánlat" : `${p.extra ? "+\u2060" : ""}${Array.isArray(p.ft) ? p.ft.map(num).join("–") : num(p.ft)}\u00a0Ft`;
/** "18 000 Ft-tól" for ranges, the plain price otherwise. */
export const from = (id: string): string => {
  const { ft } = price(id);
  return ft === undefined ? "Egyedi ajánlat" : `${num(Array.isArray(ft) ? ft[0] : ft)}\u00a0Ft`;
};

export type Job = { name: string; amount: string; parts?: { name: string; amount: string }[] };

/** Whole jobs on this very tooth: what belongs together is added up, `parts` shows the sum. */
export function jobsFor(tooth: Tooth): Job[] {
  const range = (ft: Price["ft"]): [number, number] => (Array.isArray(ft) ? ft : [ft!, ft!]);
  const ft = (id: string) => range(price(id).ft);
  const crown: [number, number] = [ft("korona-femkeramia")[0], ft("korona-cirkon")[0]];
  const show = ([lo, hi]: [number, number]) => amount({ ft: lo === hi ? lo : [lo, hi] });
  const whole = (name: string, steps: [string, [number, number]][]): Job => ({
    name,
    amount: show(steps.reduce<[number, number]>((sum, [, p]) => [sum[0] + p[0], sum[1] + p[1]], [0, 0])),
    parts: steps.map(([step, p]) => ({ name: step, amount: show(p) })),
  });
  const root: [string, [number, number]] = [`Gyökértömés, ${tooth.roots} gyökér`, ft(`gyoker-${tooth.roots}`)];
  const filling: [string, [number, number]] = ["Fedőtömés", ft("tomes")];
  const wisdom = tooth.position === 7;
  return [
    { name: "Tömés", amount: show(ft("tomes")) },
    whole("Gyökérkezelés", [root, filling]),
    ...(wisdom
      ? []
      : [whole("Koronával együtt", [root, filling, ["Korona", crown]]), { name: "Csak korona", amount: show(crown) }]),
    { name: "Eltávolítás", amount: show(ft("eltavolitas")) },
    ...(wisdom ? [{ name: "Eltávolítás feltárással", amount: show(ft("feltaras")) }] : []),
  ];
}
