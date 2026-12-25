/** Where Vera works on each weekday. Source: the practice's own opening hours. */
export type Place = "nyar" | "medicare";
export const WEEK: { day: string; short: string; place: Place; open?: number; close?: number }[] = [
  { day: "Hétfő", short: "H", place: "nyar", open: 9, close: 15 },
  { day: "Kedd", short: "K", place: "medicare" },
  { day: "Szerda", short: "Sze", place: "nyar", open: 9, close: 15 },
  { day: "Csütörtök", short: "Cs", place: "medicare" },
  { day: "Péntek", short: "P", place: "medicare" },
];
const ON_DAY = ["hétfőn", "kedden", "szerdán", "csütörtökön", "pénteken", "szombaton", "vasárnap"];

/** Easter Sunday (Gregorian), as [month, day]. */
function easter(year: number): [number, number] {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return [Math.floor((h + l - 7 * m + 114) / 31), ((h + l - 7 * m + 114) % 31) + 1];
}

/** Hungarian public holidays. `date` is a UTC-midnight calendar day. */
export function isHoliday(date: Date): boolean {
  const key = `${date.getUTCMonth() + 1}-${date.getUTCDate()}`;
  if (["1-1", "3-15", "5-1", "8-20", "10-23", "11-1", "12-24", "12-25", "12-26"].includes(key)) return true;
  const [m, d] = easter(date.getUTCFullYear());
  const sunday = Date.UTC(date.getUTCFullYear(), m - 1, d);
  return [-2, 0, 1, 49, 50].some((n) => sunday + n * 864e5 === date.getTime());
}

/** The calendar day and clock time in Budapest, whatever the visitor's own zone. */
export function budapest(now: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Budapest", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(now).map((p) => [p.type, p.value]),
  );
  const date = new Date(Date.UTC(+parts.year, +parts.month - 1, +parts.day));
  return { date, weekday: (date.getUTCDay() + 6) % 7, time: +parts.hour + +parts.minute / 60 };
}

export type Status = { weekday: number; open: boolean; holiday: boolean; title: string; next: string };

export function status(now: Date): Status {
  const { date, weekday, time } = budapest(now);
  const holiday = isHoliday(date);
  const today = holiday ? undefined : WEEK[weekday];
  const open = today?.open !== undefined && time >= today.open && time < today.close!;
  const later = today?.open !== undefined && time < today.open;

  let next = "";
  for (let i = 1; i < 21 && !next; i++) {
    const day = new Date(date.getTime() + i * 864e5);
    const w = WEEK[(day.getUTCDay() + 6) % 7];
    if (w?.open === undefined || isHoliday(day)) continue;
    const name = ON_DAY[(day.getUTCDay() + 6) % 7];
    const when =
      i === 1 ? "holnap" : i < 7 ? name : `${day.toLocaleDateString("hu-HU", { month: "long", day: "numeric", timeZone: "UTC" })} (${WEEK[(day.getUTCDay() + 6) % 7].day.toLowerCase()})`;
    next = `A Nyár utcában legközelebb ${when} rendelünk, ${w.open}:00-tól.`;
  }

  if (open) return { weekday, open, holiday, title: `Most rendelünk a Nyár utcában, ${today!.close}:00-ig`, next: "" };
  if (later) return { weekday, open, holiday, title: `Ma ${today!.open}:00-tól ${today!.close}:00-ig rendelünk a Nyár utcában`, next: "" };
  if (holiday) return { weekday, open, holiday, title: "Ma ünnepnap van", next };
  if (today?.place === "medicare") return { weekday, open, holiday, title: "Vera ma a Medicare fogászaton rendel", next };
  return { weekday, open, holiday, title: today ? "A mai rendelésnek vége" : "Hétvégén nem rendelünk", next };
}
