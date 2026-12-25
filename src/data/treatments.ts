import type { ImageMetadata } from "astro";
import { from } from "./prices";
import kezeles from "../assets/photos/munka-kezeles.jpg";
import lampa from "../assets/photos/munka-lampa.jpg";
import rontgen from "../assets/photos/rontgen.jpg";
import mosoly from "../assets/photos/mosoly-utana.jpg";
import rendelo from "../assets/photos/rendelo.jpg";
import portre from "../assets/photos/vera-portre.jpg";
import viki from "../assets/photos/viki.jpg";
import szekben from "../assets/photos/vera-szekben.jpg";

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
    title: "Gyökérkezelés Újpesten, gépi tágítással", description: "Gépi gyökérkezelés Újpesten 30 000 Ft-tól, a gyökerek száma szerint. Helyi érzéstelenítésben, Dr. Hammersberg Vera fogszakorvosnál.",
    lead: "Kitisztítjuk a gyulladt gyökércsatornát, majd lezárjuk. A cél, hogy a saját foga megmaradjon.",
    photo: rontgen, alt: "Dr. Hammersberg Vera röntgenfelvételt készít egy páciens fogáról", from: "gyoker-1",
    prices: ["gyoker-1", "gyoker-2", "gyoker-3", "gyoker-4", "ideiglenes-1", "ideiglenes-2", "ideiglenes-3", "ideiglenes-4", "tomes"],
    sections: [
      { title: "Miért géppel?", text: "A gépi tágítás gyorsabb és pontosabb, mint a kézi. Kevesebb ideig kell nyitva tartania a száját, és a csatorna alakja egyenletesebb lesz, így jobban lezárható." },
      { title: "Fájni fog?", text: "Helyi érzéstelenítésben dolgozunk. Ha fél a kezeléstől, szóljon előre: altatásos kezelésre is van lehetőség." },
      { title: "Mi kerül a fogra utána?", text: "Fedőtömés vagy korona. A fedőtömés ára külön tétel, ezért itt is feltüntettük." },
    ],
  },
  {
    slug: "tomes-betet", name: "Tömés és betét", line: "Fogszínű tömés, vagy pontosan illeszkedő betét.",
    title: "Esztétikus tömés és betét Újpesten", description: "Fogszínű esztétikus tömés 18 000 Ft-tól, kompozit és préskerámia betét (inlay, onlay) Újpesten, Dr. Hammersberg Veránál.",
    lead: "A szuvas részt eltávolítjuk, és fogszínű anyaggal építjük vissza a fogat. Nagyobb hiánynál a betét tartósabb és pontosabb, mint a tömés.",
    photo: lampa, alt: "Dr. Hammersberg Vera nagyítós szemüvegben dolgozik", from: "tomes",
    prices: ["tomes", "alabeleles", "everx", "betet-kompozit", "betet-keramia", "csonkfelepites", "amalgam", "barazdazaras", "ideiglenes-tomes"],
    sections: [
      { title: "Tömés vagy betét?", text: "Kisebb lyukra tömés való. Ha a fogból sok hiányzik, a betét (inlay, onlay) jobban illeszkedik és tovább tart." },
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
      { title: "Cirkon", text: "Fémmentes, a legtermészetesebb hatású. Elöl, ahol látszik, ezt érdemes választani." },
      { title: "Fémkerámia", text: "Belül fémváz, kívül fogszínű kerámia. Erős, hátsó fogakra jó választás." },
      { title: "Ideiglenes korona", text: "Amíg a végleges elkészül, ideiglenes korona vagy híd védi a fogat, és nem marad hézag a mosolyában." },
      { title: "Csapcsonk", text: "Ha a gyökér egészséges, de a fog koronája nagyrészt hiányzik, a csap ad tartást az új koronának." },
    ],
  },
  {
    slug: "fogsor", name: "Kivehető fogsor", line: "Részleges, teljes vagy fémlemezes.",
    title: "Kivehető fogsor készítése és javítása Újpesten", description: "Teljes kivehető fogsor 150 000 Ft, fogsorjavítás 20 000 Ft Újpesten. Részleges és fémlemezes fogsor egyedi ajánlattal.",
    lead: "Ha több fog vagy az egész fogsor hiányzik, a kivehető pótlással újra lehet rágni és mosolyogni. A törött fogsort is megjavítjuk.",
    photo: rendelo, alt: "Az újpesti rendelő két türkiz kezelőszékkel", from: "fogsor-teljes", priceLabel: `Teljes: ${from("fogsor-teljes")}`,
    prices: ["fogsor-teljes", "regisztralas", "fogsor-reszleges", "fogsor-femlemez", "fogsorjavitas"],
    sections: [
      { title: "Melyik való Önnek?", text: "A kombinált pótlásnak rögzített és kivehető része is van, és a megmaradt fogakhoz kapcsolódik, ezért stabilabb. Teljes fogsorra akkor van szükség, ha már nincs mihez rögzíteni. A vizsgálaton megnézzük, és ajánlatot adunk." },
    ],
  },
  {
    slug: "fogko-eltavolitas", name: "Fogkő-eltávolítás", line: "Ultrahanggal, utána polírozással.",
    title: "Fogkő-eltávolítás ultrahanggal Újpesten", description: "Ultrahangos fogkő-eltávolítás és polírozás Újpesten 20 000 Ft-tól, kérésre érzéstelenítéssel. Dr. Hammersberg Vera fogszakorvos.",
    lead: "A fogkő ínygyulladást, később fogágybetegséget okozhat, és otthon nem lehet lemosni. Ultrahanggal leszedjük, majd simára polírozzuk a fogakat.",
    photo: kezeles, alt: "Dr. Hammersberg Vera egy páciens fogát kezeli", from: "fogko",
    prices: ["fogko", "fogko-erzestelenites", "ellenorzes"],
    sections: [{ title: "Érzékeny a foga?", text: "Kérjen érzéstelenítést hozzá. Az ára külön tétel, itt is megtalálja." }],
  },
  {
    slug: "fogfeherites", name: "Fogfehérítés", line: "Otthon sínnel, vagy belülről a rendelőben.",
    title: "Fogfehérítés Újpesten, otthoni sínnel", description: "Fogfehérítő sín 80 000 Ft, fehérítőkészlet 25 000 Ft-tól, gyökérkezelt fog belső fehérítése Újpesten, Dr. Hammersberg Veránál.",
    lead: "Kávé, tea, bor, dohány: a fogak idővel elszíneződnek. Az egyedi sínnel otthon fehéríthet, a gyökérkezelt, besötétedett fogat pedig belülről világosítjuk.",
    photo: szekben, alt: "Dr. Hammersberg Vera egy pácienssel a kezelőben", from: "feherito-sin", priceLabel: `Otthoni sín: ${from("feherito-sin")}`,
    prices: ["feherito-sin", "feherito-4", "feherito-8", "belso-feherites", "fogekszer"],
    sections: [
      { title: "Külső fehérítés sínnel", text: "Egyedi sín készül a fogaira, ebbe kerül a fehérítő gél. Otthon hordja, a készlet méretét együtt választjuk ki." },
      { title: "Belső fehérítés", text: "A gyökérkezelt fog idővel besötétedhet. Ezt belülről lehet világosítani, a rendelőben." },
    ],
  },
  {
    slug: "harapasemelo-sin", name: "Harapásemelő sín", line: "Éjszakára, ha csikorgatja a fogát.",
    title: "Éjszakai harapásemelő sín fogcsikorgatásra", description: "Egyedi éjszakai harapásemelő sín 40 000 Ft fogcsikorgatás (bruxizmus) és állkapocsfájdalom ellen. Vera Dent, Újpest.",
    lead: "Aki éjjel csikorgatja a fogát, koptatja is. Az egyedi sín védi a fogakat, és kíméli az állkapcsot.",
    photo: viki, alt: "Viki, az asszisztens, mögötte egy állkapocsröntgen a képernyőn", from: "harapasemelo", priceLabel: from("harapasemelo"),
    prices: ["harapasemelo", "ellenorzes"],
    sections: [{ title: "Miről veheti észre?", text: "Reggelente fájó állkapocs, kopott fogélek, vagy ha a párja hallja éjszaka. Jelezze a vizsgálaton, és megnézzük." }],
  },
  {
    slug: "altatasos-fogaszat", name: "Altatásos fogászat", line: "Ha fél a kezeléstől, vagy sok a tennivaló.",
    title: "Altatásos fogászat Budapesten", description: "Fogászati kezelés altatásban Dr. Hammersberg Verával a Medicare fogászaton, az Eiffel Klinikán. Előzetes vizsgálattal, altatóorvossal.",
    lead: "Altatóorvos felügyeli az alvását, amíg a fogait kezeljük. Egy alkalommal több kezelés is elvégezhető.",
    photo: portre, alt: "Dr. Hammersberg Vera mosolyog", prices: [],
    sections: [
      { title: "Kinek való?", list: ["Aki nagyon fél a fogorvostól", "Akinél nagyobb beavatkozás vár, például bölcsességfog-műtét", "Akinek erős a garatreflexe", "Akinek az egészségi állapota nyugodt kezelést kíván"] },
      { title: "Hogyan zajlik?", steps: ["Előzetes konzultáció és orvosi vizsgálat, hogy kizárjuk a kockázatokat.", "Az altatást aneszteziológus végzi, és végig figyeli a légzését és a keringését.", "Amíg alszik, elvégezzük a szükséges kezeléseket.", "Megfigyelőben ébred, és néhány óra múlva kísérővel hazamehet."] },
      { title: "Hol?", text: "Az altatásos kezelés nem a Nyár utcában, hanem a Medicare fogászaton, az Eiffel Klinikán van. Az előzetes vizsgálathoz telefonon kérjen időpontot." },
    ],
  },
];

/** The price shown in lists of treatments. */
export const listPrice = (t: Treatment) => t.priceLabel ?? (t.from ? `${from(t.from)}-tól` : "Egyedi ajánlat");
