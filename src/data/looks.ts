/** Three looks for the practice to choose from. Same content and wiring; delete the two that lose. */
export const LOOKS = [
  { key: "mosoly", name: "Mosoly", href: "/", swatch: ["#ffb183", "#ffffff", "#07383a"] },
  { key: "pottyos", name: "Pöttyös", href: "/pottyos", swatch: ["#ef5fa2", "#00756c", "#d7dc4a"] },
  { key: "rontgen", name: "Röntgen", href: "/rontgen", swatch: ["#06161f", "#8fd3e8", "#ffb65c"] },
] as const;
export type Look = (typeof LOOKS)[number]["key"];

/** Title and description of the homepage, whichever look it wears. */
export const HOME = {
  title: "Fogorvos Újpesten: Dr. Hammersberg Vera | Vera Dent",
  description: "Családi fogászati magánrendelő Újpesten, néhány percre Újpest-Központtól. Koppintson a fájó fogára, és nézze meg a kezelés árát, vagy kérjen időpontot.",
};
