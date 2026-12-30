# Slotly

@AGENTS.md

## Product
AI booking receptionist for salons in India.
- Customers chat on WhatsApp in Hindi, Hinglish or English.
- The AI books, reschedules and cancels appointments.
- The owner watches from an inbox and can take over any chat.

## Screens
Inbox, Calendar, Setup, Simulator. Nothing else.

## Stack
Next.js, TypeScript, Tailwind, shadcn. Prisma 7 + PostgreSQL.

## Style
Tokens live in `app/globals.css`; use them instead of hard-coded values.
- Background `#FAF9F7`, white panels, 1px `#E8E5E0` borders.
- Accent plum `#6B2C55` (the `primary` token; shadcn's `accent` is the neutral hover fill).
- Inter, 14px body text, 8px radius (chat bubbles and the reply box use `rounded-2xl`, 16px).
- No shadows or gradients.
- Calendar blocks are coloured by service (`--service-1` to `-6`); off-hours are hatched.

## Rules
- Small, reusable components.
- Read in server components with Prisma; write through server actions. Bookings go only through `/lib/booking`.
- Every query filters by `businessId` (`getCurrentBusiness()`).
- Demo data lives in `prisma/seed.ts`. Ask before changing the schema.
- No new packages without asking.
- No extra features.
