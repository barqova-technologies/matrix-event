# Matrix Events & Marketing

Marketing website for **Matrix Events & Marketing**, a Lucknow-based event management and marketing company (a unit of Infinity Ventures). 100+ events, trusted by India's top brands.

## Tech Stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/): animations
- [next-themes](https://github.com/pacocoursey/next-themes): dark/light theme
- [Neon](https://neon.tech/) Postgres: bookings store
- [Resend](https://resend.com/): ticket confirmation emails
- [qrcode](https://github.com/soldair/node-qrcode) + [jsQR](https://github.com/cozmo/jsQR): ticket QR codes and gate scanning

## Getting Started

Install dependencies:

```bash
npm install
```

Copy the environment template and fill it in:

```bash
cp .env.example .env.local
```

Create the booking table once per database:

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

Run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | Run ESLint |

## Project Structure

```
app/          # Next.js App Router (layout, pages, global styles)
  events/     # Event listing, event page, issued tickets
  gate/       # Staff QR check-in scanner
  api/        # Ticket QR images, booking CSV export
components/   # UI sections (Hero, Services, Gallery, Clients, Contact, ...)
db/           # schema.sql, run once against Neon
lib/          # Event data, promo codes, booking logic, email template
public/       # Static assets
scripts/      # Build/utility scripts
```

## Events & bookings

Event content lives in `lib/events.ts`. Add a new entry to `EVENTS` and it
appears at `/events` and `/events/<slug>` with its own metadata, JSON-LD, and
booking form. No database write is needed to publish an event.

Events retire themselves. Anything whose `endsAt` has passed drops out of the
listing into a "Past nights" section, leaves the sitemap, and stops accepting
bookings: the booking form is replaced and both server actions reject late
attempts. There is no status flag to remember to flip.

### How booking works

Entry is complimentary and gated by promo code. The code is both the access
key and the lead-capture mechanism. A code decides two things:

Promo codes live in the `promo_codes` table, not in source, so they can be
added or retired without a redeploy and are not exposed by this repository.
Manage them with:

```bash
npm run db:promos -- list shaam-e-ishq
npm run db:promos -- add ISHQEXAMPLE shaam-e-ishq jalsa 10 "handed to partner X"
npm run db:promos -- disable ISHQEXAMPLE
```

Each code maps to one tier and a per-booking pass cap. Codes are reusable by
any number of people; the cap is not stock.

Codes are reusable by any number of people. Baithak is capped at 500 seats in
total (`TIERS.baithak.capacity`); Jalsa is uncapped. Capacity is enforced inside
the `INSERT`, so simultaneous bookings cannot oversell. A guest may book as
often as they like, the same tier included, and each booking is its own ticket
with its own code and its own confirmation email. Seat capacity and the code's
per-booking pass cap are the only limits.

To change codes, prices, caps, or seating copy, edit `PROMO_CODES` and `TIERS`
in `lib/events.ts` and redeploy. Nothing is stored in the database.

### Tickets

On confirmation the guest gets a BookMyShow-style popup with their QR, and a
confirmation email (`lib/emails/ticket-email.ts`). Both point at
`/events/<slug>/ticket/<code>`, which is `noindex` and never cached. The QR
itself is served from `/api/qr/<code>` and encodes that ticket URL.

### Gate check-in

The gate picks its own event: anything running now, or within 8 hours either
side of its window, wins, so staff clearing stragglers after the end time keep
scanning the right night even if a later event is already published. Outside
that window it falls back to the next upcoming event, then the most recent past
one. Check-in itself never expires, so a ticket can still be admitted late.

`/gate` is the staff scanner. Set `GATE_PASSCODE` to enable it; volunteers
unlock once and the session lasts 14 hours. It scans with the rear camera,
falls back to typing the code, shows who the ticket belongs to, and admits
guests one group at a time: a 20-pass ticket can be admitted across several
arrivals. Counts are written atomically, so two phones scanning the same
ticket cannot double-admit.

The camera needs HTTPS (or `localhost`). On a phone, use the Vercel preview URL.

### Lead export

`/api/admin/bookings` returns every booking as CSV. Authorised either by an
unlocked gate session or `?key=$ADMIN_EXPORT_KEY`.

## Gotchas

Hard-won details that are not obvious from the code.

**Tailwind v4, no `tailwind.config.ts`.** The theme lives in `@theme` blocks in
`app/globals.css`. Unknown utilities are dropped **silently** rather than
erroring. After changing theme tokens, confirm the class actually appears in
the built CSS under `.next/static/css/` instead of trusting a green build.

**Dark mode is class-based.** `@custom-variant dark (&:where(.dark, .dark *))`
in `globals.css` is what makes `dark:` follow next-themes' `.dark` class. Remove
it and every `dark:` utility silently switches to `prefers-color-scheme`.

**Never write a regex escape in the middleware matcher.** `"\."` inside a
string literal collapses to `"."`, which matches any character, and the negative
lookahead then rejects every path and the middleware stops running with no
error. The matcher is deliberately escape-free.

**`position: sticky` does not work in this codebase.** `body { overflow-x:
hidden }` plus `overflow-hidden` on several sections both defeat it. The
scroll-held sections in `components/motion/ScrollMotion.tsx` use transforms
instead.

**Booking capacity is enforced inside the `INSERT`,** not by a read-then-write.
A burst of simultaneous bookings would otherwise all read the same seat count
and oversell Baithak. Same pattern guards gate check-in against two scanners
admitting the same ticket at once.

**`radix-ui` is a barrel package.** Without `optimizePackageImports` in
`next.config.mjs`, importing one primitive pulls the whole surface into the
client bundle (~110kB on the booking page).

**Ambience comes in two flavours.** `Ambience` is static and server-rendered;
`AmbienceScroll` is scroll-reactive and pulls in framer-motion. The gate uses
the static one on purpose: it is a staff tool, not a showcase.
