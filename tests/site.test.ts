import { describe, expect, it } from "vitest";
import { isHoliday, status } from "../src/lib/hours";
import { amount, price, jobsFor } from "../src/data/prices";
import { TEETH, toothByFdi } from "../src/lib/teeth";
import { SPECS } from "../src/lib/tooth-shape";
import { TREATMENTS } from "../src/data/treatments";
import { bookingMail, parseBooking } from "../worker/booking";

const plain = (s: string) => s.replace(/[\u00a0\u2060]/g, (c) => (c === "\u00a0" ? " " : ""));

describe("opening hours", () => {
  it.each([
    ["2027-01-11T08:30:00+01:00", "Ma 9:00-tól 15:00-ig rendelünk a Nyár utcában"],
    ["2027-01-11T09:00:00+01:00", "Most rendelünk a Nyár utcában, 15:00-ig"],
    ["2027-01-11T15:00:00+01:00", "A mai rendelésnek vége"],
    ["2027-01-12T10:00:00+01:00", "Vera ma a Medicare fogászaton rendel"],
    ["2027-01-16T10:00:00+01:00", "Hétvégén nem rendelünk"],
    ["2027-03-29T10:00:00+02:00", "Ma ünnepnap van"],
    ["2027-07-14T07:30:00Z", "Most rendelünk a Nyár utcában, 15:00-ig"],
  ])("%s: %s", (at, title) => expect(status(new Date(at)).title).toBe(title));

  it("names the next surgery day and skips holidays", () => {
    expect(status(new Date("2027-01-12T10:00:00+01:00")).next).toBe("A Nyár utcában legközelebb holnap rendelünk, 9:00-tól.");
    // Good Friday 2027: Monday is Easter Monday, so Wednesday comes next.
    expect(status(new Date("2027-03-26T10:00:00+01:00")).next).toBe("A Nyár utcában legközelebb szerdán rendelünk, 9:00-tól.");
  });

  it("knows the movable holidays", () => {
    for (const d of ["2027-03-26", "2027-03-29", "2027-05-17", "2028-04-14", "2028-04-17"]) expect(isHoliday(new Date(d)), d).toBe(true);
    expect(isHoliday(new Date("2027-03-30"))).toBe(false);
  });
});

describe("prices", () => {
  it("formats forints the Hungarian way", () => {
    expect(plain(amount(price("tomes")))).toBe("18 000–30 000 Ft");
    expect(plain(amount(price("korona-cirkon")))).toBe("103 000 Ft");
    expect(plain(amount(price("alabeleles")))).toBe("+3000–5000 Ft");
    expect(amount(price("fogsor-reszleges"))).toBe("Egyedi ajánlat");
  });
  it("prices a root canal by the tooth's roots", () => {
    const root = (fdi: number) => plain(jobsFor(toothByFdi(fdi)!)[1].parts![0].amount);
    expect([root(11), root(14), root(16), root(36)]).toEqual(["30 000 Ft", "40 000 Ft", "50 000 Ft", "40 000 Ft"]);
  });
  it("adds up a whole job", () => {
    const jobs = jobsFor(toothByFdi(36)!).map((j) => `${j.name}: ${plain(j.amount)}`);
    expect(jobs).toEqual([
      "Tömés: 18 000–30 000 Ft",
      "Gyökérkezelés: 58 000–70 000 Ft",
      "Koronával együtt: 113 000–173 000 Ft",
      "Csak korona: 55 000–103 000 Ft",
      "Eltávolítás: 20 000–30 000 Ft",
    ]);
  });
  it("offers no crown on a wisdom tooth, but surgical removal", () => {
    const names = jobsFor(toothByFdi(48)!).map((p) => p.name);
    expect(names.join()).not.toMatch(/korona/i);
    expect(names).toContain("Eltávolítás feltárással");
  });
  it("lists only treatments that are on the price list", () => {
    for (const t of TREATMENTS) for (const id of [...t.prices, ...(t.from ? [t.from] : [])]) expect(() => price(id)).not.toThrow();
  });
});

it("draws as many roots as it charges for", () => {
  expect(TEETH).toHaveLength(32);
  for (const t of TEETH) expect(SPECS[t.jaw][t.position].roots.length, t.name).toBe(t.roots);
});

describe("booking", () => {
  const form = (over: Record<string, string | null> = {}) => {
    const f = new FormData();
    const all = { nev: "Kiss Éva", telefon: "+36 30 123 4567", email: "eva@pelda.hu", uzenet: "", hozzajarulas: "igen", beleegyezes: "igen", adatvedelem: "igen", ...over };
    for (const [k, v] of Object.entries(all)) if (v !== null) f.set(k, v);
    return f;
  };
  it("accepts a complete request", () => expect(parseBooking(form())).toMatchObject({ ok: true, data: { name: "Kiss Éva" } }));
  it.each([["nev", " "], ["telefon", "123"], ["email", "eva@pelda"], ["uzenet", "x".repeat(2001)], ["hozzajarulas", null], ["beleegyezes", null], ["adatvedelem", null]])(
    "refuses a bad %s", (key, value) => expect(parseBooking(form({ [key]: value }))).toEqual({ ok: false, fields: [key] }));
  it("tells the practice who is afraid, but not in the subject", () => {
    const mail = (over = {}) => { const b = parseBooking(form(over)); return b.ok ? bookingMail(b.data) : { subject: "", text: "" }; };
    expect(mail({ felek: "igen" }).text).toContain("FÉL A FOGORVOSTÓL");
    expect(mail({ felek: "igen" }).subject).toBe("Időpontkérés: Kiss Éva");
    expect(mail().text).not.toContain("FÉL");
  });
  it("keeps line breaks out of the mail subject", () => {
    const b = parseBooking(form({ nev: "Éva\r\nBcc: x@y.hu" }));
    expect(b.ok && bookingMail(b.data).subject).toBe("Időpontkérés: Éva Bcc: x@y.hu");
  });
});
