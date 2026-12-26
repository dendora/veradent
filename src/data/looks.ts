/** Five options for the practice; only the first leads with the family. Delete the four that lose. */
export const LOOKS = [
  { key: "csalad", name: "Család", href: "/", swatch: ["#f0d3b8", "#35c4c6", "#ffffff"] },
  { key: "fogak", name: "Fogak", href: "/fogak", swatch: ["#bfe8ee", "#2dbfd0", "#f0d3b8"] },
  { key: "rendelo", name: "Rendelő", href: "/rendelo", swatch: ["#f0d3b8", "#56c5c9", "#e9f6f7"] },
  { key: "beszelgetes", name: "Beszélgetés", href: "/beszelgetes", swatch: ["#bdebe8", "#18a9ad", "#ffffff"] },
  { key: "nyarutca", name: "Nyár utca", href: "/nyar-utca", swatch: ["#9fe0e4", "#f3c152", "#2fc0c4"] },
] as const;
export type Look = (typeof LOOKS)[number]["key"];

export const TITLE = "Fogorvos Újpesten: Dr. Hammersberg Vera | Vera Dent";
/** Description for the options that leave the family out. */
export const PLAIN = "Fogászati magánrendelő Újpesten, néhány percre Újpest-Központtól. Koppintson a fájó fogára, és nézze meg, mennyibe kerülhet a kezelése, vagy kérjen időpontot.";
