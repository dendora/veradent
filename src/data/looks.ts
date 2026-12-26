/** Five options for the practice; only the first leads with the family. Delete the four that lose. */
export const LOOKS = [
  { key: "csalad", name: "Család", href: "/", swatch: ["#f0d3b8", "#17807a", "#ffffff"] },
  { key: "fogak", name: "Fogak", href: "/fogak", swatch: ["#cbdce8", "#3f7fbd", "#ffffff"] },
  { key: "rendelo", name: "Rendelő", href: "/rendelo", swatch: ["#ecdcd5", "#a34f74", "#ffffff"] },
  { key: "beszelgetes", name: "Beszélgetés", href: "/beszelgetes", swatch: ["#dde5b9", "#8da02f", "#ffffff"] },
  { key: "nyarutca", name: "Nyár utca", href: "/nyar-utca", swatch: ["#e4eaf4", "#f3c152", "#7d3326"] },
] as const;
export type Look = (typeof LOOKS)[number]["key"];

export const TITLE = "Fogorvos Újpesten: Dr. Hammersberg Vera | Vera Dent";
/** Description for the options that leave the family out. */
export const PLAIN = "Fogászati magánrendelő Újpesten, néhány percre Újpest-Központtól. Koppintson a fájó fogára, és nézze meg a kezelés árát, vagy kérjen időpontot.";
