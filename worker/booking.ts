export type Booking = { name: string; phone: string; email: string; message: string; afraid: boolean };
type Parsed = { ok: true; data: Booking } | { ok: false; fields: string[] };

const LIMITS = { nev: 100, telefon: 30, email: 100, uzenet: 2000 } as const;
export const CONSENTS = ["hozzajarulas", "beleegyezes", "adatvedelem"] as const;

export function parseBooking(form: FormData): Parsed {
  const text = (key: keyof typeof LIMITS) => {
    const v = form.get(key);
    return typeof v === "string" ? v.trim() : "";
  };
  // Header fields must stay on one line.
  const line = (key: keyof typeof LIMITS) => text(key).replace(/[\r\n\t]+/g, " ");
  const data = { name: line("nev"), phone: line("telefon"), email: line("email"), message: text("uzenet"), afraid: form.get("felek") === "igen" };
  const fields: string[] = [];
  if (!data.name || data.name.length > LIMITS.nev) fields.push("nev");
  if (data.phone.replace(/\D/g, "").length < 8 || data.phone.length > LIMITS.telefon) fields.push("telefon");
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(data.email) || data.email.length > LIMITS.email) fields.push("email");
  if (data.message.length > LIMITS.uzenet) fields.push("uzenet");
  for (const c of CONSENTS) if (form.get(c) !== "igen") fields.push(c);
  return fields.length ? { ok: false, fields } : { ok: true, data };
}

export const bookingMail = (b: Booking) => ({
  subject: `Időpontkérés: ${b.name}`,
  text: [`Név: ${b.name}`, `Telefon: ${b.phone}`, `E-mail: ${b.email}`, ...(b.afraid ? ["", "FÉL A FOGORVOSTÓL: ezt bejelölte az űrlapon."] : []), "", b.message || "(Nem írt üzenetet.)", "", "Mindhárom nyilatkozatot elfogadta az űrlapon.", "A foglalás telefonos visszaigazolással válik érvényessé."].join("\n"),
});
