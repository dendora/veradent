import type { Jaw } from "./tooth-shape";

/** The 32 teeth in dentists' (FDI) numbering, named the way a patient would say it. */
export type Tooth = {
  fdi: number;
  jaw: Jaw;
  side: "right" | "left";
  /** 0 = front tooth, 7 = wisdom tooth. */
  position: number;
  name: string;
  /** Usual number of roots; the X-ray decides. */
  roots: number;
};

const NAMES = [
  "nagymetsző",
  "kismetsző",
  "szemfog",
  "első kisőrlő",
  "második kisőrlő",
  "első nagyőrlő",
  "második nagyőrlő",
  "bölcsességfog",
];
const LOWER_NAMES = ["középső metsző", "oldalsó metsző", ...NAMES.slice(2)];
const ROOTS: Record<Jaw, number[]> = {
  upper: [1, 1, 1, 2, 1, 3, 3, 3],
  lower: [1, 1, 1, 1, 1, 2, 2, 2],
};

const quadrant = (q: number, jaw: Jaw, side: Tooth["side"]): Tooth[] =>
  NAMES.map((_, position) => ({
    fdi: q * 10 + position + 1,
    jaw,
    side,
    position,
    name: `${side === "right" ? "Jobb" : "Bal"} ${jaw === "upper" ? "felső" : "alsó"} ${(jaw === "upper" ? NAMES : LOWER_NAMES)[position]}`,
    roots: ROOTS[jaw][position],
  }));

export const TEETH: Tooth[] = [
  ...quadrant(1, "upper", "right"),
  ...quadrant(2, "upper", "left"),
  ...quadrant(3, "lower", "left"),
  ...quadrant(4, "lower", "right"),
];

export const toothByFdi = (fdi: number) => TEETH.find((t) => t.fdi === fdi);
