/** Static site from `dist/`, plus the booking form. Only /api/* runs this code. */
import { parseBooking, bookingMail } from "./booking";

export interface Env {
  ASSETS: Fetcher;
  EMAIL: SendEmail;
  LIMIT: RateLimit;
  MAIL_FROM: string;
  MAIL_TO: string;
}

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/idopont") return url.pathname.startsWith("/api/") ? json({ error: "not_found" }, 404) : env.ASSETS.fetch(request);
    if (request.method !== "POST") return new Response(null, { status: 405, headers: { allow: "POST" } });
    if (request.headers.get("origin") !== url.origin) return json({ error: "origin" }, 403);
    if (Number(request.headers.get("content-length") ?? 0) > 20_000) return json({ error: "too_large" }, 413);

    const { success } = await env.LIMIT.limit({ key: request.headers.get("cf-connecting-ip") ?? "local" });
    if (!success) return json({ error: "too_many" }, 429);

    const form = await request.formData().catch(() => null);
    if (!form) return json({ error: "bad_form" }, 400);
    const wantsJson = request.headers.get("accept")?.includes("application/json");
    const done = () => (wantsJson ? json({ ok: true }) : Response.redirect(`${url.origin}/idopontkeres-elkuldve`, 303));
    // Bots fill the hidden field. Tell them it worked.
    if (form.get("weboldal")) return done();

    const booking = parseBooking(form);
    if (!booking.ok) return json({ error: "invalid", fields: booking.fields }, 422);
    try {
      await env.EMAIL.send({ from: { email: env.MAIL_FROM, name: "Vera Dent weboldal" }, to: [env.MAIL_TO], replyTo: booking.data.email, ...bookingMail(booking.data) });
    } catch (error) {
      // Never log the request itself: it can hold health data.
      console.error("Booking mail failed:", (error as { code?: string }).code ?? "unknown");
      return json({ error: "mail" }, 502);
    }
    return done();
  },
} satisfies ExportedHandler<Env>;
