/** Three looks for the practice to choose from. Same content and wiring; delete the two that lose. */
export const LOOKS = [
  { key: "reztabla", name: "Réztábla", href: "/", swatch: ["#e0a53f", "#c08f34", "#17130e"] },
  { key: "album", name: "Családi album", href: "/album", swatch: ["#2a2624", "#f3eee6", "#8c2f36"] },
  { key: "kartotek", name: "Kartoték", href: "/kartotek", swatch: ["#d5decf", "#fcfcf6", "#22397f"] },
] as const;
export type Look = (typeof LOOKS)[number]["key"];

/** Title and description of the homepage, whichever look it wears. */
export const HOME = {
  title: "Fogorvos Újpesten: Dr. Hammersberg Vera | Vera Dent",
  description: "Orvoscsalád fogászati magánrendelője Újpesten, néhány percre Újpest-Központtól. Koppintson a fájó fogára, és nézze meg a kezelés árát, vagy kérjen időpontot.",
};
