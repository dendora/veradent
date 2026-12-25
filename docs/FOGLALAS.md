# Plan: pre-booking and Vera's calendar

Status: planned, not started. Phase 1 (request form, callback) is what the site has today.

## The rule everything follows

A visitor never books. They **pre-book**: pick a free time and leave a phone number. It becomes an appointment only when the practice calls back and confirms. Every screen and message says so. Vera owns the calendar and can change anything in it.

## States

`requested` → `confirmed` | `declined` | `cancelled`; `confirmed` → `cancelled`.

- `requested` holds the time, so two people can't be promised the same one. It is never released by itself: after one surgery day without a call it shows as overdue.
- Moving a request to another time keeps the same record.
- "No answer" is a counter and a timestamp on the request, not a state.

## Visitor (`/bejelentkezes`)

1. What for: a treatment, or the tooth carried over from the homepage (`#fog-36`).
2. When: free times on Nyár utca days, or "nem találok jót, hívjanak vissza" (today's form, always available).
3. Name, phone, e-mail, declarations as today. Button: "Előfoglalás elküldése".
4. Result page: "Ezt az időpontot félretettük. Akkor végleges, ha telefonon megerősítettük."

One URL per step (`?lepes=2`); back and refresh keep the choices. The calendar shows only free times, never why another one is taken.

## Back office (`/rendelo`), phone first

- **Visszahívandó** on top: oldest first, overdue marked, number is a tap-to-call link. Buttons: Megerősítem, Másik időpont, Nem vette fel, Elutasítom.
- **Naptár**: day and week view. Tap an empty time to add an appointment taken by phone; tap an entry to move, edit or cancel it.
- **Szabadság, zárva**: close a day or part of it. The homepage's "ma rendel" line reads the same data, replacing the fixed holiday list in `src/lib/hours.ts`.
- **Beállítások**: weekly hours, treatment lengths, how far ahead visitors can pick.

## Build

- Same Worker. New: `worker/calendar.ts` (pure rules), `worker/api/slots.ts`, `worker/api/office.ts`, `migrations/`, pages under `src/pages/rendelo/`.
- D1 database, EU jurisdiction (check current D1 docs when creating it; it can't be changed later).
- Login: Cloudflare Access with one-time e-mail codes for a short allowlist, so there are no passwords of our own. The Worker verifies the Access token on every `/rendelo` and `/api/office` request, not just the path.
- Notice of a new request: e-mail to the practice with a link only, no name, tooth or message.

Schema (local Budapest date plus minutes from midnight, so clock changes can't move an appointment):

- `appointments`: id, date, start_min, length_min, state, treatment, tooth, name, phone, email, note, source (`web` | `office`), calls, last_call_at, created_at, updated_at
- `cells`: (date, quarter) primary key, appointment_id. One row per 15 minutes held. Written in the same batch as the appointment: a clash fails the insert, so double booking is impossible even if two people press send together.
- `closures`: date, from_min, to_min, reason
- `settings`: weekly hours, treatment lengths, days ahead
- `log`: when, who, appointment id, action. No patient data.

Routes: `GET /api/slots?treatment=`, `POST /api/idopont` (existing, gains an optional time), `GET|POST|PATCH /api/office/*`.

## Edge cases

- The time is taken while the form is being filled in: say so, keep everything typed, offer the nearest free ones.
- Fake requests blocking the calendar: one open request per phone number, the existing rate limit, Turnstile only if abuse appears (it is a third-party request: `/cookie` and the privacy text would change).
- A closure over existing appointments: list who has to be called before saving.
- Medicare days are never offered: that calendar isn't ours.
- D1 is down: the visitor gets today's callback form.

## Privacy

Tooth, treatment and note are health data. Agree a retention period with the practice, delete on schedule, never log form content, and update the privacy notice before launch.

## Done when

- Two simultaneous requests for one time: exactly one wins (tested).
- A request never appears anywhere as a booking before confirmation.
- Every `/api/office` route refuses a missing, expired or foreign Access token (tested per route).
- Vera can confirm, move and close a day on their own phone without help.
- The callback form still works with the calendar switched off.

## Later, on the same calendar

SMS reminders, and a phone receptionist that pre-books by the same rules.
