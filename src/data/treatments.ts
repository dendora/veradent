import type { ImageMetadata } from "astro";
import { from } from "./prices";
import kezeles from "../assets/photos/kezeles.jpg";
import nagyito from "../assets/photos/nagyito.jpg";
import rontgen from "../assets/photos/rontgen.jpg";
import mosoly from "../assets/photos/mosoly-utana.jpg";
import fogmodell from "../assets/photos/fogmodell.jpg";
import altatas from "../assets/photos/altatas.jpg";
import modell from "../assets/photos/modellt-mutat.jpg";
import paciens from "../assets/photos/vera-paciens.jpg";

/** Copy condensed from the practice's own site. No promises it did not make. */
export type Treatment = {
  slug: string;
  name: string;
  /** One line for lists. */
  line: string;
  title: string;
  description: string;
  lead: string;
  photo: ImageMetadata;
  alt: string;
  /** Lowest listed price. */
  from?: string;
  /** Say what the price buys when "from" alone would mislead. */
  priceLabel?: string;
  prices: string[];
  sections: { title: string; text?: string; list?: string[]; steps?: string[] }[];
};

export const TREATMENTS: Treatment[] = [
  {
    slug: "gyokerkezeles", name: "Gyökérkezelés", line: "Gépi tágítással, hogy a fog megmaradhasson.",
    title: "Gyökérkezelés Újpesten, gépi tágítással", description: "Gépi gyökértömés Újpesten 30 000 Ft-tól, a gyökerek száma szerint. Helyi érzéstelenítésben, Dr. Hammersberg Vera fogszakorvosnál.",
    lead: "Kitisztítjuk a gyulladt gyökércsatornát, majd lezárjuk. A cél, hogy a saját foga megmaradjon.",
    photo: rontgen, alt: "Dr. Hammersberg Vera röntgenfelvételt készít egy páciens fogáról", from: "gyoker-1",
    prices: ["gyoker-1", "gyoker-2", "gyoker-3", "gyoker-4", "ideiglenes-1", "ideiglenes-2", "ideiglenes-3", "ideiglenes-4", "tomes"],
    sections: [
      { title: "Miért géppel?", text: "A gépi tágítás gyorsabb és pontosabb, mint a kézi, így kevesebb ideig kell nyitva tartania a száját." },
      { title: "Fájni fog?", text: "Helyi érzéstelenítésben dolgozunk. Ha fél a kezeléstől, szóljon előre: altatásos kezelésre is van lehetőség." },
      { title: "Mi kerül a fogra utána?", text: "Fedőtömés vagy korona. A fedőtömés ára külön tétel, ezért itt is feltüntettük." },
    ],
  },
  {
    slug: "tomes-betet", name: "Tömés és betét", line: "Fogszínű tömés, vagy pontosan illeszkedő betét.",
    title: "Esztétikus tömés és betét Újpesten", description: "Fogszínű esztétikus tömés 18 000 Ft-tól, kompozit és préskerámia betét (inlay, onlay) Újpesten, Dr. Hammersberg Veránál.",
    lead: "A szuvas részt eltávolítjuk, és fogszínű anyaggal építjük vissza a fogat. Ha sok hiányzik belőle, betétet készítünk.",
    photo: nagyito, alt: "Dr. Hammersberg Vera nagyítós szemüvegben dolgozik", from: "tomes",
    prices: ["tomes", "alabeleles", "everx", "betet-kompozit", "betet-keramia", "csonkfelepites", "amalgam", "barazdazaras", "ideiglenes-tomes"],
    sections: [
      { title: "Tömés vagy betét?", text: "Kisebb lyukra tömés való. Nagyobb hiánynál a betét (inlay, onlay) pontosabban illeszkedik, és általában tovább tart. A vizsgálaton megnézzük, melyik való Önnek." },
      { title: "Hol készül?", text: "A tömés az újpesti rendelőben. A betéteket a Medicare fogászaton készítjük." },
    ],
  },
  {
    slug: "korona-hid", name: "Korona és híd", line: "Cirkonból vagy fémkerámiából.",
    title: "Cirkon és fémkerámia korona, híd Újpesten", description: "Fémkerámia korona 55 000 Ft, cirkon korona 103 000 Ft Újpesten. Ideiglenes korona és csapcsonk is. Dr. Hammersberg Vera fogszakorvos.",
    lead: "Ha a fogból kevés maradt, a korona megvédi. Ha egy fog már hiányzik, a híd pótolja a két szomszédjára támaszkodva.",
    photo: mosoly, alt: "Mosoly az elülső fogakra készült koronákkal", from: "korona-femkeramia",
    prices: ["korona-femkeramia", "korona-cirkon", "ideiglenes-rendeloi", "ideiglenes-technikus", "csap-ontott", "csap-uvegszal", "atvagas"],
    sections: [
      { title: "Cirkon", text: "Fémmentes és természetes hatású. Elöl, ahol látszik, jó választás." },
      { title: "Fémkerámia", text: "Belül fémváz, kívül fogszínű kerámia. Erős, hátsó fogakra jó választás." },
      { title: "Ideiglenes korona", text: "Amíg a végleges elkészül, ideiglenes korona vagy híd védheti a fogat." },
      { title: "Csapcsonk", text: "Ha a fogból kevés maradt, a gyökérbe rögzített csap ad tartást az új koronának." },
    ],
  },
  {
    slug: "fogsor", name: "Kivehető fogsor", line: "Részleges, teljes vagy fémlemezes.",
    title: "Kivehető fogsor készítése és javítása Újpesten", description: "Teljes kivehető fogsor 150 000 Ft, fogsorjavítás 20 000 Ft Újpesten. Részleges és fémlemezes fogsor egyedi ajánlattal.",
    lead: "Ha több foga vagy az összes hiányzik, kivehető fogsor pótolhatja őket. Fogsort javítunk is.",
    photo: fogmodell, alt: "Dr. Hammersberg Vera egy fogmodellen magyaráz egy páciensnek", from: "fogsor-teljes", priceLabel: `Teljes: ${from("fogsor-teljes")}`,
    prices: ["fogsor-teljes", "regisztralas", "fogsor-reszleges", "fogsor-femlemez", "fogsorjavitas"],
    sections: [
      { title: "Melyik való Önnek?", text: "A kombinált pótlásnak rögzített és kivehető része is van, és a megmaradt fogakhoz kapcsolódik. Teljes fogsorra akkor van szükség, ha már nincs mihez rögzíteni. A vizsgálaton megnézzük, és ajánlatot adunk." },
    ],
  },
  {
    slug: "fogko-eltavolitas", name: "Fogkő-eltávolítás", line: "Ultrahanggal, utána polírozással.",
    title: "Fogkő-eltávolítás ultrahanggal Újpesten", description: "Ultrahangos fogkő-eltávolítás és polírozás Újpesten 20 000 Ft-tól, kérésre érzéstelenítéssel. Dr. Hammersberg Vera fogszakorvos.",
    lead: "A fogkőtől begyulladhat az íny, és fogmosással már nem jön le. Ultrahanggal eltávolítjuk, majd simára polírozzuk a fogakat.",
    photo: kezeles, alt: "Dr. Hammersberg Vera egy páciens fogát kezeli", from: "fogko",
    prices: ["fogko", "fogko-erzestelenites", "ellenorzes"],
    sections: [{ title: "Érzékeny a foga?", text: "Kérjen érzéstelenítést hozzá. Az ára külön tétel, itt is megtalálja." }],
  },
  {
    slug: "fogfeherites", name: "Fogfehérítés", line: "Otthon, egyedi sínnel. Gyökérkezelt fogat belülről, a rendelőben.",
    title: "Fogfehérítés Újpesten, otthoni sínnel", description: "Fogfehérítő sín 80 000 Ft, fehérítőkészlet 25 000 Ft-tól, gyökérkezelt fog belső fehérítése Újpesten, Dr. Hammersberg Veránál.",
    lead: "Kávé, tea, bor, dohány: a fogak idővel elszíneződnek. Az egyedi sínnel otthon fehéríthet, a gyökérkezelt, besötétedett fogat pedig belülről világosítjuk.",
    photo: paciens, alt: "Dr. Hammersberg Vera mosolyog, mellette egy páciens ül a kezelőszékben", from: "feherito-sin", priceLabel: `Otthoni sín: ${from("feherito-sin")}`,
    prices: ["feherito-sin", "feherito-4", "feherito-8", "belso-feherites", "fogekszer"],
    sections: [
      { title: "Külső fehérítés sínnel", text: "Egyedi sín készül a fogaira, ebbe kerül a fehérítő gél. Otthon hordja, a készlet méretét együtt választjuk ki." },
      { title: "Belső fehérítés", text: "A gyökérkezelt fog idővel besötétedhet. Ezt belülről lehet világosítani, a rendelőben." },
    ],
  },
  {
    slug: "harapasemelo-sin", name: "Harapásemelő sín", line: "Éjszakára, ha csikorgatja a fogát.",
    title: "Éjszakai harapásemelő sín fogcsikorgatásra", description: "Egyedi éjszakai harapásemelő sín fogcsikorgatásra (bruxizmus), 40 000 Ft. Vera Dent, Újpest.",
    lead: "Aki éjjel csikorgatja a fogát, koptatja is. Az egyedi sín ettől óvja a fogakat.",
    photo: modell, alt: "Dr. Hammersberg Vera fogmodellt mutat a székben ülő páciensnek", from: "harapasemelo", priceLabel: from("harapasemelo"),
    prices: ["harapasemelo", "ellenorzes"],
    sections: [{ title: "Miről veheti észre?", text: "Reggelente fájó állkapocs, kopott fogélek, vagy ha a párja hallja éjszaka. Jelezze a vizsgálaton, és megnézzük." }],
  },
  {
    slug: "altatasos-fogaszat", name: "Altatásos fogászat", line: "Ha fél a kezeléstől, vagy sok a tennivaló.",
    title: "Altatásos fogászat Budapesten", description: "Fogászati kezelés altatásban Dr. Hammersberg Verával a Medicare fogászaton, az Eiffel Klinikán. Előzetes vizsgálattal, altatóorvossal.",
    lead: "Altatóorvos felügyeli az alvását, amíg a fogait kezeljük. Egy alkalommal több kezelés is elvégezhető.",
    photo: altatas, alt: "Dr. Hammersberg Vera védőruhában kezel, mellette az altatás figyelőmonitora", prices: [],
    sections: [
      { title: "Kinek való?", list: ["Aki nagyon fél a fogorvostól", "Akire nagyobb beavatkozás vár, például bölcsességfog-műtét", "Akinek erős a garatreflexe", "Akinek az egészségi állapota miatt fontos a nyugodt kezelés"] },
      { title: "Hogyan zajlik?", steps: ["Előzetes konzultáció és orvosi vizsgálat, ahol felmérjük a kockázatokat.", "Az altatást aneszteziológus végzi, és végig figyeli a légzését és a keringését.", "Amíg alszik, elvégezzük a szükséges kezeléseket.", "A megfigyelőben ébred, és ha jól van, általában néhány óra múlva kísérővel hazamehet."] },
      { title: "Hol?", text: "Az altatásos kezelés nem a Nyár utcában, hanem a Medicare fogászaton, az Eiffel Klinikán van. Az előzetes vizsgálathoz telefonon kérjen időpontot." },
    ],
  },
];

/** The price shown in lists of treatments. */
export const listPrice = (t: Treatment) => t.priceLabel ?? (t.from ? `${from(t.from)}-tól` : "Egyedi ajánlat");
