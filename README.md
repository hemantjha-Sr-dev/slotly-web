# Slotly

AI booking receptionist for salons in India. Screens: Inbox, Calendar, Setup and Simulator.

The WhatsApp connection and the AI are not built yet: Simulator replies are scripted, while bookings and messages are saved for real. There is no login yet, so don't deploy this publicly.

## Run locally

1. `npm install`
2. Create `.env` with `DATABASE_URL` (pooled) and `DIRECT_URL` (direct) for a PostgreSQL database. URL-encode special characters in the password.
3. `npm run db:migrate && npm run db:seed`
4. `npm run dev`

`npm test` runs the booking tests. It writes temporary data, so use a development database.
