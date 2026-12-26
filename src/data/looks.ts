/** Five options for the practice; only the first leads with the family. Delete the four that lose. */
export const LOOKS = [
  { key: "csalad", name: "Család", href: "/", swatch: ["#f0d3b8", "#17807a", "#ffffff"] },
  { key: "fogak", name: "Fogak", href: "/fogak", swatch: ["#bfe0dd", "#1b8b91", "#ffffff"] },
  { key: "rendelo", name: "Rendelő", href: "/rendelo", swatch: ["#e9dfd0", "#2c6f7c", "#ffffff"] },
  { key: "beszelgetes", name: "Beszélgetés", href: "/beszelgetes", swatch: ["#c3e3d8", "#219178", "#ffffff"] },
  { key: "nyarutca", name: "Nyár utca", href: "/nyar-utca", swatch: ["#b8dcd9", "#f3c152", "#14666a"] },
] as const;
export type Look = (typeof LOOKS)[number]["key"];

export const TITLE = "Fogorvos Újpesten: Dr. Hammersberg Vera | Vera Dent";
/** Description for the options that leave the family out. */
export const PLAIN = "Fogászati magánrendelő Újpesten, néhány percre Újpest-Központtól. Koppintson a fájó fogára, és nézze meg a kezelés árát, vagy kérjen időpontot.";
