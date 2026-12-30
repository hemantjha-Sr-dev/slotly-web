# Slotly

**AI booking receptionist for salons in India.** Customers chat on WhatsApp in Hindi, Hinglish or English, and the receptionist books, reschedules and cancels for them. The owner watches from an inbox and can take over any chat.

> **Status: early development.** The app and booking engine work. WhatsApp and the AI are not connected yet: a built-in Simulator stands in for the customer, with scripted replies and real bookings.

## Screens

| Screen | What you can do |
|---|---|
| **Inbox** | Read chats, filter "Needs you" and "Booked", take over from the AI, reschedule or cancel |
| **Calendar** | Day view with one column per staff member, colour-coded services, hatched off-hours |
| **Setup** | Edit services, staff, weekly hours, days off and the receptionist's greeting and tone |
| **Simulator** | Chat as a customer and watch the booking appear in the calendar |

Works on desktop and mobile.

## How booking stays correct

- **No double booking.** A PostgreSQL exclusion constraint stops one staff member from having overlapping active bookings, even when two requests arrive at once.
- **One path for writes.** Every booking goes through the functions in `lib/booking`, which validate input with Zod.
- **Helpful failures.** A taken slot returns `SLOT_TAKEN` with the 3 nearest free times.
- **India time.** Timestamps are stored in UTC and shown in Asia/Kolkata.

## Tech stack

Next.js 16 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Prisma 7 · PostgreSQL · Vitest

## Getting started

You need Node.js 20.19 or newer and a PostgreSQL database, for example a free [Supabase](https://supabase.com) project.

```bash
git clone https://github.com/hemantjha-Sr-dev/slotly-web.git
cd slotly-web
```

Create a `.env` file in the project root:

```bash
# Pooled connection, used by the app
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres"
# Direct connection, used for migrations
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres"
```

Special characters in the password must be URL-encoded (`?` becomes `%3F`, `@` becomes `%40`).

```bash
npm install
npm run db:migrate
npm run db:seed     # demo salon, staff, services and customers
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | Lint the code |
| `npm test` | Booking tests. Writes temporary data, so use a development database |
| `npm run db:migrate` | Apply database migrations |
| `npm run db:seed` | Load demo data |

## Project structure

```
app/            screens and server actions
components/     UI, grouped by screen
lib/booking/    slot finding and booking rules
lib/data/       database reads for the screens
prisma/         schema, migrations and seed data
tests/          booking tests
```

## Current limitations

- **No login.** Do not deploy this publicly: anyone who opens it can see customers and change bookings.
- **No WhatsApp or AI integration** yet.
- **AI settings** are stored in a browser cookie, not in the database.
- **One salon** (the seeded demo) is supported for now.

## Roadmap

- [ ] Owner login
- [ ] WhatsApp connection
- [ ] AI replies in Hindi, Hinglish and English
- [ ] AI settings saved per salon
